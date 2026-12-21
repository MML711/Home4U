import "./chat.scss";
import { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import { SocketContext } from "../../context/SocketContext";
import apiRequest, { errorMessage } from "../../lib/apiRequest";
import { format } from "timeago.js";
import { useLocation } from "react-router-dom";
import { useNotificationStore } from "../../lib/notificationStore";
import { avatar } from "../../lib/photos";
import { SendHorizontal, X } from "lucide-react";

// The list with one chat changed and moved to the top (its newest message).
const withNewest = (list, chatId, changes) => {
  const found = list.find((c) => c.id === chatId);
  if (!found) return list;
  return [{ ...found, ...changes }, ...list.filter((c) => c.id !== chatId)];
};

// Your conversations, newest message first, and the one you open. Both
// follow new messages live.
function Chat({ chats }) {
  // The list as the page loaded it, then kept up to date here. When the
  // page loads it again, the new one replaces it.
  const [list, setList] = useState(chats);
  const [loadedChats, setLoadedChats] = useState(chats);
  if (chats !== loadedChats) {
    setLoadedChats(chats);
    setList(chats);
  }
  const [chat, setChat] = useState(null);
  const [error, setError] = useState("");
  const { currentUser } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const myId = currentUser.id;

  const messageEndRef = useRef();
  const chatBoxRef = useRef(null);

  const decrease = useNotificationStore(state => state.decrease);

  // The conversation scrolls to its newest message; the page stays put.
  useEffect(() => {
    const box = messageEndRef.current?.parentElement;
    box?.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [chat])

  // On phones the conversation is below the homes: bring it into view when
  // one opens. Where it is already in view, nothing moves.
  const openId = chat?.id;
  useEffect(() => {
    if (openId) chatBoxRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [openId]);

  // Shows a fetched chat; if it was unread, the badge goes down by one at
  // once (the API then sends the exact count), and its dot stays off.
  const showChat = (data, receiver) => {
    if (!data.seenBy.includes(myId) && data.lastMessage) {
      decrease();
    }
    setChat({ ...data, receiver });
    setList((prev) => prev.map((c) => (c.id === data.id && !c.seenBy.includes(myId) ? { ...c, seenBy: [...c.seenBy, myId] } : c)));
  };

  const handleOpenChat = async (id, receiver) => {
    setError("");
    try {
      const res = await apiRequest("/chats/" + id);
      showChat(res.data, receiver);
    } catch (err) {
      setError(errorMessage(err, "Couldn't open this conversation. Please try again."));
    }
  };

  // Open the chat requested by "Send a Message" on a listing page.
  const location = useLocation();
  const openChatId = location.state?.openChatId;

  useEffect(() => {
    const target = chats.find((c) => c.id === openChatId);
    if (!target) return;
    let current = true; // ignore the answer if the page has moved on
    apiRequest("/chats/" + target.id)
      .then((res) => current && showChat(res.data, target.receiver))
      .catch((err) => current && setError(errorMessage(err, "Couldn't open this conversation. Please try again.")));
    return () => {
      current = false;
    };
    // showChat is new on every render: re-run only for a new request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openChatId, chats]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const text = formData.get("text");

    if (!text.trim()) return;

    setError("");
    try {
      const res = await apiRequest.post("/messages/" + chat.id, { text });
      setChat((prev) => ({...prev, messages: [...prev.messages, res.data]}))
      setList((prev) => withNewest(prev, chat.id, { lastMessage: res.data.text, seenBy: [myId] }));
      e.target.reset();
    } catch (err) {
      // The text stays in the box, so it can be sent again.
      setError(errorMessage(err, "Couldn't send your message. Please try again."));
    }
  }

  // What the live handler needs to know: the open chat, and which chats
  // the list has.
  const openIdRef = useRef(null);
  const listedIds = useRef(new Set());
  useEffect(() => {
    openIdRef.current = openId ?? null;
  }, [openId]);
  useEffect(() => {
    listedIds.current = new Set(list.map((c) => c.id));
  }, [list]);

  // Live messages. In the open chat they appear at once and count as read;
  // in the list, their chat moves to the top with the new message, unread.
  // A chat the list doesn't have yet (someone wrote to you for the first
  // time) brings the whole list again.
  useEffect(() => {
    if (!socket) return;
    let current = true;
    const onMessage = (message) => {
      const isOpen = message.chatId === openIdRef.current;
      if (isOpen) {
        setChat((prev) =>
          prev?.id !== message.chatId || prev.messages.some((m) => m.id === message.id)
            ? prev
            : { ...prev, messages: [...prev.messages, message] }
        );
        // If this fails, the chat shows as unread on the next visit.
        apiRequest.put("/chats/read/" + message.chatId).catch(() => {});
      }
      if (listedIds.current.has(message.chatId)) {
        const seenBy = isOpen ? [message.userId, myId] : [message.userId];
        setList((prev) => withNewest(prev, message.chatId, { lastMessage: message.text, seenBy }));
      } else {
        apiRequest("/chats")
          .then((res) => current && setList(res.data))
          .catch(() => {});
      }
    };
    socket.on("getMessage", onMessage);
    return () => {
      current = false;
      socket.off("getMessage", onMessage);
    };
  }, [socket, myId]);

  return (
    <div className="chat">
      <div className="messages">
        <h2>Messages</h2>
        {list.length === 0 && (
          <p className="empty">
            No messages yet. To talk to an owner, open their listing and
            press &quot;Send a message&quot;.
          </p>
        )}
        {error && !chat && <p className="error" role="alert">{error}</p>}
        {list.map((c) => {
          // A chat with no message yet has nothing to read.
          const unread = !c.seenBy.includes(myId) && Boolean(c.lastMessage) && chat?.id !== c.id;
          return (
            <button
              type="button"
              className={unread ? "message unread" : "message"}
              key={c.id}
              aria-current={chat?.id === c.id ? "true" : undefined}
              onClick={() => handleOpenChat(c.id, c.receiver)}
            >
              <img {...avatar(c.receiver.avatar)} alt="" />
              <span>{c.receiver.username}</span>
              {unread && <span className="visuallyHidden">(unread)</span>}
              <p>{c.lastMessage}</p>
            </button>
          );
        })}
      </div>
      {chat && (
        <div className="chatBox" ref={chatBoxRef}>
          <div className="top">
            <div className="user">
              <img {...avatar(chat.receiver.avatar)} alt="" />
              {chat.receiver.username}
            </div>
            <button type="button" className="close" onClick={() => setChat(null)} aria-label="Close conversation">
              <X size={20} />
            </button>
          </div>
          <div
            className="center"
            role="log"
            aria-label={`Conversation with ${chat.receiver.username}`}
            tabIndex={0}
          >
            {chat.messages.map((message) => (
              <div
                className={message.userId === currentUser.id ? "chatMessage own" : "chatMessage"}
                key={message.id}
              >
                <p>{message.text}</p>
                <span>{format(message.createdAt)}</span>
              </div>
            ))}
            <div ref={messageEndRef}></div>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <form onSubmit={handleSubmit} className="bottom">
            {/* The keys, for screen readers: the box is one line tall, too
                short to show them as well. */}
            <p id="message-keys" className="visuallyHidden">Enter sends; Shift+Enter starts a new line.</p>
            <textarea
              name="text"
              aria-label="Your message"
              aria-describedby="message-keys"
              placeholder="Write a message"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  e.currentTarget.form.requestSubmit();
                }
              }}
            ></textarea>
            <button>
              <SendHorizontal size={18} />
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default Chat;
