import prisma from "../lib/prisma.js";
import { findMyChat, setLastMessage } from "../lib/chats.js";
import { sendError } from "../lib/http.js";
import { deliverMessage, sendUnreadCount } from "../lib/liveChat.js";
import { requireText } from "../lib/validate.js";

export const addMessage = async (req, res) => {
  const tokenUserId = req.userId;

  try {
    const text = requireText(req.body.text, "Message", { max: 2000 });
    const chat = await findMyChat(req.params.chatId, tokenUserId);

    const message = await prisma.message.create({
      data: {
        text,
        chatId: chat.id,
        userId: tokenUserId,
      },
    });

    // Then the chat's preview, as a separate write rather than a transaction:
    // MongoDB cancels a transaction when the other person's page marks the
    // chat read at the same moment, and a transaction takes five trips to
    // the database instead of two. If only this fails, the message still
    // counts, and the next one updates the preview.
    try {
      await setLastMessage(chat.id, tokenUserId, text);
    } catch (err) {
      console.log(err);
    }

    // Live delivery to the other person, if they're online, and their
    // unread count (counted while the sender gets the answer).
    const receiverId = chat.userIDs.find((id) => id !== tokenUserId);
    deliverMessage(receiverId, message);
    sendUnreadCount(receiverId);

    res.status(201).json(message);
  } catch (err) {
    sendError(res, err, "Failed to add message!");
  }
};
