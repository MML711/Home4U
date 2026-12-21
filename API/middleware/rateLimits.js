import { ipKeyGenerator, rateLimit } from "express-rate-limit";

// Limits on guessing passwords. Only failed attempts count, so signing in
// normally never uses them up. Counts live in memory, which is fine for a
// single API server.
const WINDOW_MS = 15 * 60 * 1000;

function failureLimit({ limit, key, message }) {
  return rateLimit({
    windowMs: WINDOW_MS,
    limit,
    keyGenerator: key,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message },
  });
}

const signInMessage = "Too many failed sign-ins. Please wait 15 minutes and try again.";

// One account from one address: stops guessing that account's password.
const signInPerAccount = failureLimit({
  limit: 10,
  key: (req) => `${ipKeyGenerator(req.ip)}:${String(req.body?.username ?? "").toLowerCase()}`,
  message: signInMessage,
});

// One address, any account: stops trying many accounts from one place.
const signInPerAddress = failureLimit({
  limit: 50,
  key: (req) => ipKeyGenerator(req.ip),
  message: signInMessage,
});

export const signInLimits = [signInPerAddress, signInPerAccount];

// Wrong current passwords when changing the password, per account.
// Runs after verifyToken, which sets req.userId.
const passwordChange = failureLimit({
  limit: 5,
  key: (req) => req.userId,
  message: "Too many wrong passwords. Please wait 15 minutes and try again.",
});

export const passwordChangeLimit = (req, res, next) =>
  req.body?.password ? passwordChange(req, res, next) : next();

// Upload signatures, per account: the widget asks for one per photo, and a
// listing has at most 10.
export const uploadLimit = rateLimit({
  windowMs: WINDOW_MS,
  limit: 100,
  keyGenerator: (req) => req.userId,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many uploads. Please wait 15 minutes and try again." },
});
