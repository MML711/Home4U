import prisma from "../lib/prisma.js";
import { findMyChat, markRead } from "../lib/chats.js";
import { checkId, HttpError, sendError } from "../lib/http.js";
import { sendUnreadCount } from "../lib/liveChat.js";

export const getChats = async (req, res) => {
  const tokenUserId = req.userId;

  try {
    const chats = await prisma.chat.findMany({
      where: {
        userIDs: {
          has: tokenUserId,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // The other person in each chat, all in one query (it was one per chat),
    // and when each chat's last message was written.
    const otherId = (chat) => chat.userIDs.find((id) => id !== tokenUserId);
    const [people, latest] = await Promise.all([
      prisma.user.findMany({
        where: { id: { in: chats.map(otherId).filter(Boolean) } },
        select: {
          id: true,
          username: true,
          avatar: true,
        },
      }),
      prisma.message.groupBy({
        by: ["chatId"],
        where: { chatId: { in: chats.map((chat) => chat.id) } },
        _max: { createdAt: true },
      }),
    ]);
    for (const chat of chats) {
      chat.receiver = people.find((person) => person.id === otherId(chat)) ?? null;
    }

    // Most recent conversation first: by its last message, or by when it
    // was started if it has none yet.
    const lastAt = new Map(latest.map((row) => [row.chatId, row._max.createdAt]));
    const activity = (chat) => (lastAt.get(chat.id) ?? chat.createdAt).getTime();
    chats.sort((a, b) => activity(b) - activity(a));

    // A chat whose other person no longer exists can't be shown.
    res.status(200).json(chats.filter((chat) => chat.receiver));
  } catch (err) {
    sendError(res, err, "Failed to get chats!");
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
    // The user's other tabs learn the lower unread count too.
    if (await markRead(chat, tokenUserId)) sendUnreadCount(tokenUserId);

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
    if (await markRead(chat, tokenUserId)) sendUnreadCount(tokenUserId);
    res.status(200).json({ message: "Chat marked as read" });
  } catch (err) {
    sendError(res, err, "Failed to read chat!");
  }
};
