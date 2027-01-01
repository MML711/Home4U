import prisma from "../lib/prisma.js";
import bcrypt from "bcrypt";
import { checkAvailable, checkNotDemoAccount, publicUserFields, toPublicUser } from "../lib/users.js";
import { checkId, HttpError, sendError } from "../lib/http.js";
import { startSession } from "../lib/session.js";
import { endLiveSessions } from "../lib/liveChat.js";
import { unreadCount } from "../lib/chats.js";
import { checkEmail, checkNewPassword, checkUsername } from "../lib/validate.js";
import { checkPhoto } from "../lib/photos.js";

// Updates only your own username, email, photo and password. Any other field
// in the request is ignored. The shared demo accounts can't be changed.
export const updateUser = async (req, res) => {
  const id = req.params.id;
  const tokenUserId = req.userId;
  const { username, email, avatar, password, currentPassword } = req.body;

  if (id !== tokenUserId)
    return res.status(403).json({ message: "Not Authorized!" });

  try {
    await checkNotDemoAccount(id);
    const data = {};
    if (username !== undefined) data.username = checkUsername(username);
    if (email !== undefined) data.email = checkEmail(email);
    if (avatar) data.avatar = checkPhoto(avatar, "Photo", { samples: false });
    await checkAvailable(data, id);

    // A new password needs the current one, and ends every other session,
    // live chat included (see lib/session.js and lib/liveChat.js); this one
    // gets a fresh token below.
    if (password) {
      const newPassword = checkNewPassword(password);
      const user = await prisma.user.findUnique({
        where: { id },
        select: { password: true, tokenVersion: true },
      });
      const currentIsRight =
        typeof currentPassword === "string" &&
        (await bcrypt.compare(currentPassword, user.password));
      if (!currentIsRight) {
        throw new HttpError(400, "Your current password is incorrect");
      }
      data.password = await bcrypt.hash(newPassword, 10);
      data.tokenVersion = (user.tokenVersion ?? 0) + 1;
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data,
      select: { ...publicUserFields, tokenVersion: true },
    });

    if (password) startSession(res, updatedUser);
    res.status(200).json(toPublicUser(updatedUser));
    if (password) endLiveSessions(id);
  } catch (err) {
    sendError(res, err, "Failed to update users!");
  }
};

export const savePost = async (req, res) => {
  const tokenUserId = req.userId;

  try {
    const postId = checkId(req.body.postId, "listing id");
    const post = await prisma.post.findUnique({ where: { id: postId }, select: { id: true } });
    if (!post) throw new HttpError(404, "Listing not found");

    const savedPost = await prisma.savedPost.findUnique({
      where: {
        userId_postId: {
          userId: tokenUserId,
          postId,
        },
      },
    });

    if (savedPost) {
      // deleteMany: a second "unsave" at the same moment finds nothing left
      // to remove, which is fine.
      await prisma.savedPost.deleteMany({ where: { id: savedPost.id } });
      res.status(200).json({ message: "Post removed from saved list" });
    } else {
      await prisma.savedPost.create({
        data: {
          userId: tokenUserId,
          postId,
        },
      });
      res.status(200).json({ message: "Post saved" });
    }
  } catch (err) {
    sendError(res, err, "Failed to save or unsave post!");
  }
};

export const profilePosts = async (req, res) => {
  const tokenUserId = req.userId;
  try {
    const userPosts = await prisma.post.findMany({
      where: { userId: tokenUserId },
      orderBy: { createdAt: "desc" },
    });

    // Most recently saved first.
    const saved = await prisma.savedPost.findMany({
      where: { userId: tokenUserId },
      select: { postId: true },
      orderBy: { createdAt: "desc" },
    });
    // The listings are looked up on their own: a save made at the moment its
    // listing was deleted can outlive it, and Prisma fails a whole query
    // that includes a missing listing. Such a save is just left out.
    const savedIds = saved.map((item) => item.postId);
    const savedListings = await prisma.post.findMany({ where: { id: { in: savedIds } } });
    const byId = new Map(savedListings.map((p) => [p.id, p]));

    // Each listing says whether you saved it, as in a search.
    res.status(200).json({
      userPosts: userPosts.map((p) => ({ ...p, isSaved: byId.has(p.id) })),
      savedPosts: savedIds.filter((id) => byId.has(id)).map((id) => ({ ...byId.get(id), isSaved: true })),
    });
  } catch (err) {
    sendError(res, err, "Failed to get profile post!");
  }
};

export const getNotificationNumber = async (req, res) => {
  const tokenUserId = req.userId;
  try {
    const number = await unreadCount(tokenUserId);
    res.status(200).json({ number });
  } catch (err) {
    sendError(res, err, "Failed to get notifications!");
  }
};

