import { endSession, userIdFromToken } from "../lib/session.js";

// Lets a request through only for a signed-in user whose session is still
// valid (see userIdFromToken), and puts their id on req.userId.
export const verifyToken = async (req, res, next) => {
  try {
    const userId = await userIdFromToken(req.cookies.token);

    if (!userId) {
      endSession(res);
      return res.status(401).json({ message: "Please sign in to continue" });
    }

    req.userId = userId;
    next();
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Could not check your session" });
  }
};
