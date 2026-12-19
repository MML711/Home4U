import "./navbar.scss";
import { useContext, useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { useNotificationStore } from "../../lib/notificationStore";

// The pages everyone can go to. "Post a listing" asks you to sign in first
// if you haven't (see RequireAuth).
const pages = [
  { to: "/", label: "Home", end: true },
  { to: "/list", label: "Browse homes" },
  { to: "/add", label: "Post a listing" },
];

function Navbar() {
  // The phone menu.
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const {currentUser} = useContext(AuthContext);

  const fetch = useNotificationStore(state => state.fetch);
  const number = useNotificationStore(state => state.number);
  // The count stays in the store after signing out; it only counts while signed in.
  const unread = currentUser ? number : 0;

  // Fetch once when the user logs in, not on every render.
  useEffect(() => {
    if (currentUser) fetch();
  }, [currentUser, fetch]);

  // Escape closes the phone menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <nav>
      <div className="left">
        <Link to="/" className="logo">
          <img src="/logo.png" alt="" />
          <span>Home4U</span>
        </Link>
        {pages.map(({ to, label, end }) => (
          <NavLink key={to} to={to} end={end} className="page">
            {label}
          </NavLink>
        ))}
      </div>
      <div className="right">
        {currentUser ? (
          <div className="user">
            <img
              src={currentUser.avatar || "/noavatar.jpg"}
              alt=""
            />
            <span>{currentUser.username}</span>
            <Link to="/profile" className="profile">
              {unread > 0 && (
                <div className="notification" aria-label={`${unread} unread`}>{unread}</div>
              )}
              <span>Profile</span>
            </Link>
          </div>
        ) : (
          <div className="auth">
            <Link to="/login">Sign in</Link>
            <Link to="/register" className="register">
              Sign up
            </Link>
          </div>
        )}
        <button
          type="button"
          className="menuIcon"
          aria-expanded={open}
          aria-controls="phone-menu"
          aria-label={open ? "Close menu" : unread > 0 ? `Open menu (${unread} unread)` : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          <img src="/menu.png" alt="" />
          {unread > 0 && <span className="dot" />}
        </button>
        <div id="phone-menu" className={open ? "menu active" : "menu"}>
          {pages.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} onClick={close}>
              {label}
            </NavLink>
          ))}
          {currentUser ? (
            <NavLink to="/profile" onClick={close}>
              Profile{unread > 0 && ` (${unread} unread)`}
            </NavLink>
          ) : (
            <>
              <NavLink to="/login" onClick={close}>Sign in</NavLink>
              <NavLink to="/register" onClick={close}>Sign up</NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
