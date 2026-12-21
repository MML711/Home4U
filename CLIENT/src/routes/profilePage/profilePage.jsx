import "./profilePage.scss";
import Chat from "../../components/chat/Chat";
import List from "../../components/list/List";
import apiRequest, { errorMessage } from "../../lib/apiRequest";
import { Await, Link, useLoaderData, useNavigate } from "react-router-dom";
import { Suspense, useContext, useState } from "react";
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

  return (
    <div className="profilePage">
      <div className="details">
        <div className="wrapper">
          <div className="title">
            <h1>User Information</h1>
            <Link to="/profile/update" className="button">Update Profile</Link>
          </div>
          <div className="info">
            <span>
              Avatar:
              <img
                src={currentUser.avatar || "/noavatar.jpg"}
                alt=""
              />
            </span>
            <span>Username: <b>{currentUser.username}</b></span>
            <span>E-mail: <b>{currentUser.email}</b></span>
            <button onClick={handleLogout}>Logout</button>
            {logoutError && <p className="error" role="alert">{logoutError}</p>}
          </div>
          <div className="title">
            <h1>My listings</h1>
            <Link to="/add" className="button">Post a listing</Link>
          </div>
          <Suspense fallback={<p>Loading...</p>}>
            <Await
              resolve={post.postResponse}
              errorElement={<p>Error loading posts!</p>}
            >
              {(postResponse) => (
                <List
                  posts={postResponse.data.userPosts}
                  empty={<p className="empty">You haven&apos;t listed a home yet.</p>}
                />
              )}
            </Await>
          </Suspense>
          <div className="title">
            <h1>Saved homes</h1>
          </div>
          <Suspense fallback={<p>Loading...</p>}>
            <Await
              resolve={post.postResponse}
              errorElement={<p>Error loading posts!</p>}
            >
              {(postResponse) => (
                <List
                  posts={postResponse.data.savedPosts}
                  empty={
                    <p className="empty">
                      Homes you save appear here. <Link to="/list">Browse homes</Link>
                    </p>
                  }
                />
              )}
            </Await>
          </Suspense>
        </div>
      </div>
      <div className="chatContainer">
        <div className="wrapper">
          <Suspense fallback={<p>Loading...</p>}>
              <Await
                resolve={post.chatResponse}
                errorElement={<p>Error loading chats!</p>}
              >
                {(chatResponse) => <Chat chats={chatResponse.data}/>}
              </Await>
            </Suspense>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
