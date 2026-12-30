import prisma from "./prisma.js";
import { HttpError } from "./http.js";
import { people } from "../prisma/demo-data.js";

// The demo accounts (npm run db:seed) are shared: everyone signs in to them
// with the same password. So their username, email, photo and password stay
// as they are, and npm run db:seed can always find them again to reset them.
const demoEmails = new Set(people.map((p) => p.email));

export async function checkNotDemoAccount(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  if (user && demoEmails.has(user.email)) {
    throw new HttpError(403, "This is a shared demo account, so its details can't be changed. Sign up to try this with your own account.");
  }
}

// The user fields the API may send to the browser. Never the password hash.
export const publicUserFields = {
  id: true,
  username: true,
  email: true,
  avatar: true,
  createdAt: true,
};

// Picks the public fields from a full user row.
export function toPublicUser(user) {
  return Object.fromEntries(
    Object.keys(publicUserFields).map((field) => [field, user[field]])
  );
}

// A clear 409 when the username or email belongs to someone else.
// (The unique indexes still refuse a duplicate if two requests race.)
export async function checkAvailable({ username, email }, exceptUserId) {
  if (username) {
    const other = await prisma.user.findUnique({ where: { username }, select: { id: true } });
    if (other && other.id !== exceptUserId) throw new HttpError(409, "That username is taken");
  }
  if (email) {
    const other = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (other && other.id !== exceptUserId) throw new HttpError(409, "That email is already registered");
  }
}
