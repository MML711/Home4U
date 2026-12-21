import jwt from "jsonwebtoken";
import prisma from "./prisma.js";

const SESSION_DAYS = 7;

// httpOnly: page scripts can't read the token. SameSite=Lax: other sites can't
// make the browser send it with their forms. Secure (HTTPS only) in production.
function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  };
}

// Signs the user in: a token that expires with the cookie that carries it.
// tv (token version) ties the token to the current password.
export function startSession(res, user) {
  const token = jwt.sign(
    { id: user.id, tv: user.tokenVersion ?? 0 },
    process.env.JWT_SECRET_KEY,
    { expiresIn: `${SESSION_DAYS}d` }
  );
  res.cookie("token", token, {
    ...cookieOptions(),
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  });
}

// Clearing a cookie only works with the options it was set with.
export function endSession(res) {
  res.clearCookie("token", cookieOptions());
}

// The signed-in user's id, or null when the token is missing, forged or
// expired, its account is gone, or the password changed after it was issued.
export async function userIdFromToken(token) {
  if (!token) return null;
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET_KEY);
  } catch {
    return null;
  }
  const user = await prisma.user.findUnique({
    where: { id: payload.id },
    select: { id: true, tokenVersion: true },
  });
  if (!user || (user.tokenVersion ?? 0) !== (payload.tv ?? 0)) return null;
  return user.id;
}
