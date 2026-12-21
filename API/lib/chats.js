import prisma from "./prisma.js";
import { checkId, HttpError } from "./http.js";

// The chat with this id if the user is in it. Otherwise a 404: someone
// else's chat looks the same as one that doesn't exist.
export async function findMyChat(id, userId, include) {
  const chat = await prisma.chat.findFirst({
    where: { id: checkId(id, "chat id"), userIDs: { has: userId } },
    include,
  });
  if (!chat) throw new HttpError(404, "Chat not found");
  return chat;
}

// Writes to a chat go to MongoDB as one plain update. Prisma runs its own
// update() inside a transaction, and MongoDB cancels a transaction when
// another write reaches the same chat at the same moment (a reply while the
// other person's page marks the chat read). Plain updates are applied one
// after the other instead.
async function updateChat(chatId, update) {
  const result = await prisma.$runCommandRaw({
    update: "Chat",
    updates: [{ q: { _id: { $oid: chatId } }, u: update }],
  });
  if (result.writeErrors?.length) throw new Error(result.writeErrors[0].errmsg);
}

// Adds the user to the chat's read list, once, even when several tabs mark
// it at the same moment. (The other person stays on it: they've read their
// own message.) Says whether anything changed.
export async function markRead(chat, userId) {
  if (chat.seenBy.includes(userId)) return false;
  await updateChat(chat.id, { $addToSet: { seenBy: { $oid: userId } } });
  return true;
}

// How many of the user's chats have a message they haven't read (the
// badge). A chat that was started but has no message yet doesn't count.
export function unreadCount(userId) {
  return prisma.chat.count({
    where: {
      userIDs: { has: userId },
      NOT: { seenBy: { has: userId } },
      lastMessage: { not: null },
    },
  });
}

// After a new message: it becomes the chat's preview, and only the sender
// has read it, so the other person sees the chat as unread.
export async function setLastMessage(chatId, senderId, text) {
  await updateChat(chatId, { $set: { lastMessage: text, seenBy: [{ $oid: senderId }] } });
}
