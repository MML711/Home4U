import { Server } from "socket.io";
import { userIdFromToken } from "./session.js";
import { unreadCount } from "./chats.js";

// Live chat over Socket.IO, on the API's own server. Messages are saved
// through the REST API (POST /api/messages/:chatId), which then calls
// deliverMessage. Browsers only listen: they can't send each other
// anything directly.
let io = null;

const roomFor = (userId) => `user:${userId}`;

// The sign-in cookie from the connection request's Cookie header.
function readToken(cookieHeader = "") {
  const pair = cookieHeader.split(/;\s*/).find((c) => c.startsWith("token="));
  return pair ? decodeURIComponent(pair.slice("token=".length)) : null;
}

export function startLiveChat(httpServer, clientUrl) {
  io = new Server(httpServer, {
    cors: { origin: clientUrl || false, credentials: true },
    // Browsers don't apply CORS to WebSockets, so check the page's site
    // here too: a page elsewhere can't open a chat with a visitor's cookie.
    // (Only browsers send an Origin; other programs can't use a visitor's
    // cookie anyway.)
    allowRequest: (req, callback) => {
      const origin = req.headers.origin;
      callback(null, !origin || origin === clientUrl);
    },
  });

  // Only signed-in users may connect, and who they are comes from their
  // session, never from anything the browser says.
  io.use(async (socket, next) => {
    try {
      const userId = await userIdFromToken(readToken(socket.handshake.headers.cookie));
      if (!userId) return next(new Error("Please sign in to continue"));
      socket.data.userId = userId;
      next();
    } catch (err) {
      console.log(err);
      next(new Error("Could not check your session"));
    }
  });

  // One room per user, so every tab they have open gets their messages.
  io.on("connection", (socket) => {
    socket.join(roomFor(socket.data.userId));
  });
}

// After a password change: drops the user's live connections without a
// goodbye, so browsers reconnect by themselves. Tabs that have the new
// sign-in cookie get back in; the sessions the change ended are refused.
export function endLiveSessions(userId) {
  const ids = io?.sockets.adapter.rooms.get(roomFor(userId)) ?? [];
  for (const id of [...ids]) io.sockets.sockets.get(id)?.conn.close();
}

// Sends a saved message to the receiver's open tabs, if they have any.
export function deliverMessage(receiverId, message) {
  io?.to(roomFor(receiverId)).emit("getMessage", message);
}

// Sends the user's open tabs their number of unread chats (the badge),
// after something may have changed it. `at` is when it was counted: two
// counts can arrive out of order, and the later count is the right one.
// Nothing is counted for a user with no tab open. Never throws: the change
// itself has already worked.
export async function sendUnreadCount(userId) {
  if (!io?.sockets.adapter.rooms.get(roomFor(userId))?.size) return;
  try {
    const at = Date.now();
    const number = await unreadCount(userId);
    io.to(roomFor(userId)).emit("unreadCount", { number, at });
  } catch (err) {
    console.log(err);
  }
}
