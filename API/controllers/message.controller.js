import prisma from "../lib/prisma.js";
import { findMyChat } from "../lib/chats.js";
import { sendError } from "../lib/http.js";
import { deliverMessage } from "../lib/liveChat.js";
import { requireText } from "../lib/validate.js";

export const addMessage = async (req, res) => {
  const tokenUserId = req.userId;

  try {
    const text = requireText(req.body.text, "Message", { max: 2000 });
    const chat = await findMyChat(req.params.chatId, tokenUserId);

    // The message and the chat's preview are saved together: all or nothing.
    // Only the sender has read it now, so the other person sees it as unread.
    const [message] = await prisma.$transaction([
      prisma.message.create({
        data: {
          text,
          chatId: chat.id,
          userId: tokenUserId,
        },
      }),
      prisma.chat.update({
        where: {
          id: chat.id,
        },
        data: {
          seenBy: { set: [tokenUserId] },
          lastMessage: text,
        },
      }),
    ]);

    // Live delivery to the other person, if they're online.
    const receiverId = chat.userIDs.find((id) => id !== tokenUserId);
    deliverMessage(receiverId, message);

    res.status(201).json(message);
  } catch (err) {
    sendError(res, err, "Failed to add message!");
  }
};
