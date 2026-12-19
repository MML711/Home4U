import { createContext, useEffect, useState } from "react";
import { onSessionEnded } from "../lib/apiRequest";

export const AuthContext = createContext();

export const AuthContextProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null
  );
  // Why you were signed out, shown on the sign-in page.
  const [notice, setNotice] = useState("");

  const updateUser = (data) => {
    setCurrentUser(data);
    if (data) setNotice("");
  };

  useEffect(() => {
    localStorage.setItem("user", JSON.stringify(currentUser));
  }, [currentUser]);

  // The saved user is only a copy: the cookie decides. When the API says the
  // session is over (on the first request of a visit at the latest: the
  // navigation bar asks for unread messages), sign out here too.
  useEffect(() => {
    if (!currentUser) return;
    onSessionEnded(() => {
      setCurrentUser(null);
      setNotice("Your session has ended. Please sign in again.");
    });
    return () => onSessionEnded(null);
  }, [currentUser]);

  return (
    <AuthContext.Provider value={{ currentUser, updateUser, notice }}>
      {children}
    </AuthContext.Provider>
  );
};
