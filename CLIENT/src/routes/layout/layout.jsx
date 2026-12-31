import "./layout.scss";
import Navbar from "../../components/navbar/Navbar";
import Toast from "../../components/toast/Toast";
import WakeNotice from "../../components/wakeNotice/WakeNotice";
import { Navigate, Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";

function Layout() {
  return (
    <div className="layout">
      {/* The header stays on screen; the keyboard can jump past it. */}
      <a href="#main" className="skipLink">Skip to content</a>
      <header className="navbar">
        <Navbar />
      </header>
      <main id="main" className="content" tabIndex={-1}>
        <Outlet />
      </main>
      <Toast />
      <WakeNotice />
      {/* Pages scroll with the window: a new page opens at the top, and
          Back and Forward return to where you were. */}
      <ScrollRestoration />
    </div>
  );
}

// Pages for signed-in users only. Anyone else goes to the sign-in page,
// which brings them back here afterwards.
function RequireAuth() {
  const { currentUser } = useContext(AuthContext);
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

export { Layout, RequireAuth };
