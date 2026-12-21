import { useContext, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import apiRequest, { errorMessage } from "./apiRequest";

// Saving a listing and messaging its owner, for listing cards and the
// listing page. Signed-out visitors are sent to sign in first, and come
// back to the page they were on.
export function useListingActions(post) {
  const { currentUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [saved, setSaved] = useState(Boolean(post.isSaved));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const signInFirst = () =>
    navigate("/login", { state: { from: location.pathname + location.search } });

  const toggleSave = async () => {
    if (!currentUser) return signInFirst();

    setError("");
    setIsSaving(true);
    setSaved((prev) => !prev);
    try {
      await apiRequest.post("/users/save", { postId: post.id });
    } catch (err) {
      setSaved((prev) => !prev);
      setError(errorMessage(err, "Couldn't save this home. Please try again."));
    } finally {
      setIsSaving(false);
    }
  };

  const messageOwner = async () => {
    if (!currentUser) return signInFirst();

    setError("");
    try {
      // Starts a chat with the owner, or returns the existing one.
      const res = await apiRequest.post("/chats", { receiverId: post.userId });
      navigate("/profile", { state: { openChatId: res.data.id } });
    } catch (err) {
      setError(errorMessage(err, "Couldn't start a conversation. Please try again."));
    }
  };

  return {
    saved,
    isSaving,
    error,
    isOwn: currentUser?.id === post.userId,
    toggleSave,
    messageOwner,
  };
}
