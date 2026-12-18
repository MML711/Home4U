import prisma from "./prisma.js";
import { HttpError } from "./http.js";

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
