import prisma from "../lib/prisma.js";
import { findMyChat, markRead } from "../lib/chats.js";
import { checkId, HttpError, sendError } from "../lib/http.js";

export const getChats = async (req, res) => {
  const tokenUserId = req.userId;

  try {
    const chats = await prisma.chat.findMany({
      where: {
        userIDs: {
          hasSome: [tokenUserId],
        },
      },
    });

    for (const chat of chats) {
      const receiverId = chat.userIDs.find((id) => id!== tokenUserId);

      const receiver = await prisma.user.findUnique({
        where: {
          id: receiverId,
        },
        select: {
          id: true,
          username: true,
          avatar: true,
        },
      });
      chat.receiver = receiver;
    }

    res.status(200).json(chats);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to get chats!" });
  }
};

// Opening a chat marks it as read. Nothing is written unless you're in it.
export const getChat = async (req, res) => {
  const tokenUserId = req.userId;

  try {
    const chat = await findMyChat(req.params.id, tokenUserId, {
      messages: {
        orderBy: {
          createdAt: "asc",
        },
      },
    });
    await markRead(chat, tokenUserId);

    res.status(200).json(chat);
  } catch (err) {
    sendError(res, err, "Failed to get chat!");
  }
};

export const addChat = async (req, res) => {
  const tokenUserId = req.userId;
  const receiverId = req.body.receiverId;

  try {
    checkId(receiverId, "receiver");
    if (receiverId === tokenUserId) {
      throw new HttpError(400, "You can't start a chat with yourself");
    }
    const receiver = await prisma.user.findUnique({ where: { id: receiverId }, select: { id: true } });
    if (!receiver) throw new HttpError(404, "User not found");

    // Reuse the existing conversation between these two users, if any.
    const existingChat = await prisma.chat.findFirst({
      where: {
        userIDs: {
          hasEvery: [tokenUserId, receiverId],
        },
      },
    });
    if (existingChat) return res.status(200).json(existingChat);

    const newChat = await prisma.chat.create({
      data: {
        userIDs: [tokenUserId, receiverId],
        // The creator has nothing unread in a chat they just started.
        seenBy: [tokenUserId],
      },
    });
    res.status(200).json(newChat);
  } catch (err) {
    sendError(res, err, "Failed to add chat!");
  }
};

// Called when a message arrives in the chat you have open.
export const readChat = async (req, res) => {
  const tokenUserId = req.userId;

  try {
    const chat = await findMyChat(req.params.id, tokenUserId);
    await markRead(chat, tokenUserId);
    res.status(200).json({ message: "Chat marked as read" });
  } catch (err) {
    sendError(res, err, "Failed to read chat!");
  }
};
