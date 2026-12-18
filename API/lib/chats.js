import prisma from "./prisma.js";
import { checkId, HttpError } from "./http.js";

// The chat with this id if the user is in it. Otherwise a 404: someone
// else's chat looks the same as one that doesn't exist.
export async function findMyChat(id, userId, include) {
  const chat = await prisma.chat.findFirst({
    where: { id: checkId(id, "chat id"), userIDs: { has: userId } },
    include,
  });
  if (!chat) throw new HttpError(404, "Chat not found");
  return chat;
}

// Adds the user to the chat's read list, once. (The other person stays on
// it: they've read their own message.)
export async function markRead(chat, userId) {
  if (chat.seenBy.includes(userId)) return;
  await prisma.chat.update({
    where: { id: chat.id },
    data: { seenBy: { push: userId } },
  });
}
