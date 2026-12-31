// Demo data: npm run db:seed adds (or resets) the demo accounts from
// demo-data.js with their listings, saved listings and chats.
// npm run db:seed -- --remove takes them out again.
//
// Only the demo accounts are ever changed. Running it again updates them
// in place: accounts and listings keep their ids, so anyone else's saves
// of a demo listing, and their chats with a demo account, keep working.
// It refuses to run if a demo username or email belongs to someone else.
import "../lib/loadEnv.js";
import bcrypt from "bcrypt";
import prisma from "../lib/prisma.js";
import { checkListing } from "../lib/listing.js";
import { DEMO_PASSWORD, people, listings, saves, chats } from "./demo-data.js";

const HOUR = 60 * 60 * 1000;
const hoursAgo = (hours) => new Date(Date.now() - hours * HOUR);
const daysAgo = (days) => hoursAgo(days * 24);

// The demo accounts that exist, after checking that none of the demo
// usernames or emails is someone else's account.
async function existingDemoAccounts() {
  const found = await prisma.user.findMany({
    where: {
      OR: [
        { username: { in: people.map((p) => p.username) } },
        { email: { in: people.map((p) => p.email) } },
      ],
    },
    select: { id: true, username: true, email: true },
  });
  for (const user of found) {
    const person = people.find((p) => p.username === user.username || p.email === user.email);
    if (person.username !== user.username || person.email !== user.email) {
      throw new Error(`"${user.username}" (${user.email}) isn't a demo account. Nothing was changed.`);
    }
  }
  return found;
}

// Chats where every member is a demo account.
async function demoOnlyChats(ids) {
  const chats = await prisma.chat.findMany({ where: { userIDs: { hasSome: ids } }, select: { id: true, userIDs: true } });
  return chats.filter((c) => c.userIDs.every((id) => ids.includes(id))).map((c) => c.id);
}

async function removeChats(chatIds) {
  await prisma.message.deleteMany({ where: { chatId: { in: chatIds } } });
  await prisma.chat.deleteMany({ where: { id: { in: chatIds } } });
}

// Deletes listings with their details and every save of them.
async function removeListings(postIds) {
  const saves = await prisma.savedPost.deleteMany({ where: { postId: { in: postIds } } });
  await prisma.postDetail.deleteMany({ where: { postId: { in: postIds } } });
  await prisma.post.deleteMany({ where: { id: { in: postIds } } });
  return saves.count;
}

async function remove() {
  const accounts = await existingDemoAccounts();
  const ids = accounts.map((a) => a.id);
  const postIds = (await prisma.post.findMany({ where: { userId: { in: ids } }, select: { id: true } })).map((p) => p.id);
  const ownSaves = await prisma.savedPost.count({ where: { postId: { in: postIds }, userId: { in: ids } } });
  await removeChats(await demoOnlyChats(ids));
  const allSaves = await removeListings(postIds);
  await prisma.savedPost.deleteMany({ where: { userId: { in: ids } } });
  await prisma.user.deleteMany({ where: { id: { in: ids } } });
  console.log(`Removed ${accounts.length} demo accounts and their ${postIds.length} listings.`);
  const others = allSaves - ownSaves;
  if (others) console.log(`Also removed ${others} save${others === 1 ? "" : "s"} of demo listings by other accounts.`);
}

async function seed() {
  await existingDemoAccounts();
  const password = await bcrypt.hash(DEMO_PASSWORD, 10);

  // A reset restores each password and photo, and ends the account's
  // sessions (someone may have changed the demo password).
  const user = {};
  for (const person of people) {
    const existing = await prisma.user.findUnique({ where: { username: person.username }, select: { id: true, tokenVersion: true } });
    const { id } = existing
      ? await prisma.user.update({
          where: { id: existing.id },
          data: { password, avatar: null, tokenVersion: (existing.tokenVersion ?? 0) + 1 },
          select: { id: true },
        })
      : await prisma.user.create({ data: { username: person.username, email: person.email, password }, select: { id: true } });
    user[person.key] = id;
  }
  const ids = Object.values(user);

  // Listings: found again by owner and title, updated in place.
  const kept = [];
  const postId = {};
  for (const listing of listings) {
    // The API's own rules, with the demo homes' photos from demo-data.js.
    const { post, detail } = checkListing(listing, { allowedPhotos: listing.postData.images });
    const userId = user[listing.owner];
    const createdAt = daysAgo(listing.daysAgo);
    const existing = await prisma.post.findFirst({ where: { userId, title: post.title }, select: { id: true } });
    const { id } = existing
      ? await prisma.post.update({ where: { id: existing.id }, data: { ...post, createdAt }, select: { id: true } })
      : await prisma.post.create({ data: { ...post, createdAt, userId }, select: { id: true } });
    await prisma.postDetail.upsert({ where: { postId: id }, create: { ...detail, postId: id }, update: detail });
    kept.push(id);
    postId[post.title] = id;
  }
  // Demo listings that are no longer in demo-data.js.
  const gone = await prisma.post.findMany({ where: { userId: { in: ids }, id: { notIn: kept } }, select: { id: true } });
  await removeListings(gone.map((p) => p.id));

  // The demo accounts' own saves and chats are made fresh.
  await prisma.savedPost.deleteMany({ where: { userId: { in: ids } } });
  for (const s of saves) {
    await prisma.savedPost.create({ data: { userId: user[s.who], postId: postId[s.title], createdAt: daysAgo(s.daysAgo) } });
  }
  await removeChats(await demoOnlyChats(ids));
  for (const c of chats) {
    const first = c.messages[0][2];
    const [whoLast, lastText] = c.messages.at(-1);
    const chat = await prisma.chat.create({
      data: {
        userIDs: c.between.map((k) => user[k]),
        createdAt: hoursAgo(first),
        lastMessage: lastText,
        seenBy: [...new Set([whoLast, ...c.readBy])].map((k) => user[k]),
      },
    });
    await prisma.message.createMany({
      data: c.messages.map(([who, text, hours]) => ({ chatId: chat.id, userId: user[who], text, createdAt: hoursAgo(hours) })),
    });
  }

  console.log(`Demo data ready: ${people.length} accounts, ${listings.length} listings, ${saves.length} saved listings, ${chats.length} chats.`);
  console.log(`Sign in as ${people.map((p) => p.username).join(", ")} with the password "${DEMO_PASSWORD}".`);
}

try {
  await (process.argv.includes("--remove") ? remove() : seed());
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
