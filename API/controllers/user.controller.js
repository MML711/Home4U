import prisma from "../lib/prisma.js";
import bcrypt from "bcrypt";
import { checkAvailable, publicUserFields, toPublicUser } from "../lib/users.js";
import { checkId, HttpError, sendError } from "../lib/http.js";
import { startSession } from "../lib/session.js";
import { checkEmail, checkImageUrl, checkNewPassword, checkUsername } from "../lib/validate.js";

// Updates only your own username, email, photo and password. Any other field
// in the request is ignored.
export const updateUser = async (req, res) => {
  const id = req.params.id;
  const tokenUserId = req.userId;
  const { username, email, avatar, password, currentPassword } = req.body;

  if (id !== tokenUserId)
    return res.status(403).json({ message: "Not Authorized!" });

  try {
    const data = {};
    if (username !== undefined) data.username = checkUsername(username);
    if (email !== undefined) data.email = checkEmail(email);
    if (avatar) data.avatar = checkImageUrl(avatar, "Photo");
    await checkAvailable(data, id);

    // A new password needs the current one, and ends every other session
    // (see lib/session.js); this one gets a fresh token below.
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
  } catch (err) {
    sendError(res, err, "Failed to update users!");
  }
};

export const deleteUser = async (req, res) => {
  const id = req.params.id;
  const tokenUserId = req.userId;

  if (id !== tokenUserId)
    return res.status(403).json({ message: "Not Authorized!" });

  try {
    await prisma.user.delete({ where: { id } });
    res.status(200).json({ message: "User deleted" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to delete users!" });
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
      await prisma.savedPost.delete({ where: { id: savedPost.id } });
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
    });

    const saved = await prisma.savedPost.findMany({
      where: { userId: tokenUserId },
      include: { post: true },
    });

    const savedPosts = saved.map((item) => item.post);

    res.status(200).json({ userPosts, savedPosts });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to get profile post!" });
  }
};

export const getNotificationNumber = async (req, res) => {
  const tokenUserId = req.userId;
  try {
    const number = await prisma.chat.count({
      where: {
        userIDs: {
          hasSome: [tokenUserId]
        },
        NOT: {
          seenBy: {
            hasSome: [tokenUserId],
          }
        }
      }
    })

    res.status(200).json({ number });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to get profile post!" });
  }
};

