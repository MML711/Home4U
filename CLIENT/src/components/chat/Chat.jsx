import "./chat.scss";
import { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import { SocketContext } from "../../context/SocketContext";
import apiRequest, { errorMessage } from "../../lib/apiRequest";
import { format } from "timeago.js";
import { useLocation } from "react-router-dom";
import { useNotificationStore } from "../../lib/notificationStore";

function Chat({ chats }) {
  const [chat, setChat] = useState(null);
  const [error, setError] = useState("");
  const { currentUser } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);

  const messageEndRef = useRef();

  const decrease = useNotificationStore(state => state.decrease);

  // The conversation scrolls to its newest message; the page stays put.
  useEffect(() => {
    const box = messageEndRef.current?.parentElement;
    box?.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [chat])

  // Shows a fetched chat; if it was unread, the badge goes down by one.
  const showChat = (data, receiver) => {
    if (!data.seenBy.includes(currentUser.id)) {
      decrease();
    }
    setChat({ ...data, receiver });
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
      e.target.reset();
    } catch (err) {
      // The text stays in the box, so it can be sent again.
      setError(errorMessage(err, "Couldn't send your message. Please try again."));
    }
  }

  useEffect(() => {
    const read = async () => {
      try {
        await apiRequest.put("/chats/read/" + chat.id);
      } catch (err) {
        console.log(err);  
      }
    }

    if(chat && socket) {
      socket.on("getMessage", (data) => {
        if(chat.id === data.chatId) {
          setChat(prev => ({...prev, messages: [...prev.messages, data]}))
          read()
        }
      })
    }

    return () => {
      socket?.off("getMessage");
    }
  }, [chat, socket])

  return (
    <div className="chat">
      <div className="messages">
        <h1>Messages</h1>
        {chats.length === 0 && (
          <p className="empty">
            No messages yet. To talk to an owner, open their listing and
            press &quot;Send a Message&quot;.
          </p>
        )}
        {error && !chat && <p className="error" role="alert">{error}</p>}
        {chats.map((c) => {
          const unread = !c.seenBy.includes(currentUser.id) && chat?.id !== c.id;
          return (
            <button
              type="button"
              className="message"
              key={c.id}
              style={{ backgroundColor: unread ? "#fecd514e" : "white" }}
              aria-current={chat?.id === c.id ? "true" : undefined}
              onClick={() => handleOpenChat(c.id, c.receiver)}
            >
              <img src={c.receiver.avatar || "/noavatar.jpg"} alt="" />
              <span>{c.receiver.username}</span>
              {unread && <span className="visuallyHidden">(unread)</span>}
              <p>{c.lastMessage}</p>
            </button>
          );
        })}
      </div>
      {chat && (
        <div className="chatBox">
          <div className="top">
            <div className="user">
              <img src={chat.receiver.avatar || "/noavatar.jpg"} alt="" />
              {chat.receiver.username}
            </div>
            <button type="button" className="close" onClick={() => setChat(null)} aria-label="Close conversation">
              ×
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
                className="chatMessage"
                style={{
                  alignSelf:
                    message.userId === currentUser.id
                      ? "flex-end"
                      : "flex-start",
                  textAlign:
                    message.userId === currentUser.id ? "right" : "left",
                }}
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
            <textarea
              name="text"
              aria-label="Your message"
              placeholder="Write a message. Enter sends, Shift+Enter starts a new line."
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  e.currentTarget.form.requestSubmit();
                }
              }}
            ></textarea>
            <button>Send</button>
          </form>
        </div>
      )}
    </div>
  );
}

export default Chat;
