import jwt from "jsonwebtoken";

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
export function startSession(res, user) {
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET_KEY, {
    expiresIn: `${SESSION_DAYS}d`,
  });
  res.cookie("token", token, {
    ...cookieOptions(),
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  });
}

// Clearing a cookie only works with the options it was set with.
export function endSession(res) {
  res.clearCookie("token", cookieOptions());
}
