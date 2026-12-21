import "./profilePage.scss";
import Chat from "../../components/chat/Chat";
import List from "../../components/list/List";
import LoadingList from "../../components/list/LoadingList";
import apiRequest, { errorMessage } from "../../lib/apiRequest";
import { avatar } from "../../lib/photos";
import { Await, Link, useLoaderData, useNavigate } from "react-router-dom";
import { Suspense, useContext, useState } from "react";
import { LogOut, Pencil, Plus } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";

function ProfilePage() {
  const post = useLoaderData();

  const {currentUser, updateUser} = useContext(AuthContext);

  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");

  // Signed out here only once the API has cleared the cookie: otherwise the
  // next person on this computer would still be signed in.
  const handleLogout = async () => {
    setLogoutError("");
    try {
      await apiRequest.post("/auth/logout");

      navigate("/");
      updateUser(null);
    } catch (err) {
      setLogoutError(errorMessage(err, "Couldn't sign you out. Please try again."));
    }
  }

  const loadError = <p className="status">Couldn&apos;t load these homes. Please try again in a moment.</p>;

  return (
    <div className="profilePage">
      <div className="details">
        <section className="info" aria-labelledby="profile-title">
          <img {...avatar(currentUser.avatar)} alt="" />
          <div className="who">
            <h1 id="profile-title">{currentUser.username}</h1>
            <p>{currentUser.email}</p>
          </div>
          <div className="actions">
            <Link to="/profile/update" className="edit">
              <Pencil size={16} />
              Edit profile
            </Link>
            <button onClick={handleLogout}>
              <LogOut size={16} />
              Sign out
            </button>
          </div>
          {logoutError && <p className="error" role="alert">{logoutError}</p>}
        </section>
        <section aria-labelledby="listings-title">
          <div className="title">
            <h2 id="listings-title">Your listings</h2>
            <Link to="/add" className="button">
              <Plus size={18} />
              Post a listing
            </Link>
          </div>
          <Suspense fallback={<LoadingList place="yours" count={2} label="Loading your listings…" />}>
            <Await resolve={post.postResponse} errorElement={loadError}>
              {(postResponse) => (
                <List
                  posts={postResponse.data.userPosts}
                  place="yours"
                  headingLevel={3}
                  empty={<p className="empty">You haven&apos;t listed a home yet.</p>}
                />
              )}
            </Await>
          </Suspense>
        </section>
        <section aria-labelledby="saved-title">
          <div className="title">
            <h2 id="saved-title">Saved homes</h2>
          </div>
          <Suspense fallback={<LoadingList place="saved" count={2} label="Loading your saved homes…" />}>
            <Await resolve={post.postResponse} errorElement={loadError}>
              {(postResponse) => (
                <List
                  posts={postResponse.data.savedPosts}
                  place="saved"
                  headingLevel={3}
                  empty={
                    <p className="empty">
                      Homes you save appear here. <Link to="/list">Browse homes</Link>
                    </p>
                  }
                />
              )}
            </Await>
          </Suspense>
        </section>
      </div>
      <aside className="chatContainer" aria-label="Messages">
        <Suspense fallback={<p className="status">Loading...</p>}>
          <Await
            resolve={post.chatResponse}
            errorElement={<p className="status">Couldn&apos;t load your messages. Please try again in a moment.</p>}
          >
            {(chatResponse) => <Chat chats={chatResponse.data}/>}
          </Await>
        </Suspense>
      </aside>
    </div>
  );
}

export default ProfilePage;
