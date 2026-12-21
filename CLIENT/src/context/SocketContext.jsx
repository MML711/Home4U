import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { AuthContext } from "./AuthContext";
import { API_URL } from "../lib/config";
import { useNotificationStore } from "../lib/notificationStore";

export const SocketContext = createContext();

// Live chat. The API knows who you are from your sign-in cookie, so the
// socket connects only while you're signed in, and only listens: messages
// are sent through the API.
export const SocketContextProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { currentUser } = useContext(AuthContext);
  const userId = currentUser?.id;

  useEffect(() => {
    if (!userId) return;
    const newSocket = io(API_URL, { withCredentials: true });
    // Shared once connected (again after a reconnect: the same socket).
    newSocket.on("connect", () => setSocket(newSocket));
    // The unread badge, wherever you are in the app. After the connection
    // was lost it's counted again: messages may have come meanwhile.
    newSocket.on("unreadCount", (count) => useNotificationStore.getState().setLive(count));
    newSocket.io.on("reconnect", () => useNotificationStore.getState().fetch());
    return () => {
      newSocket.disconnect();
      setSocket(null);
    };
  }, [userId]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};
