import "./profileUpdatePage.scss";
import { useContext, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import apiRequest, { errorMessage } from "../../lib/apiRequest";
import { avatar as avatarPhoto } from "../../lib/photos";
import { Link, useNavigate } from "react-router-dom";
import UploadWidget from "../../components/uploadWidget/UploadWidget";

function ProfileUpdatePage() {
  const [error, setError] = useState("");
  const { currentUser, updateUser } = useContext(AuthContext);
  // The link of a newly uploaded photo; the latest upload wins.
  const [avatar, setAvatar] = useState(null);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const formData = new FormData(e.target);

    const { username, email, password, currentPassword } = Object.fromEntries(formData);

    try {
      const res = await apiRequest.put(`/users/${currentUser.id}`, {
        username,
        email,
        password,
        currentPassword,
        avatar,
      });

      updateUser(res.data);
      navigate("/profile");

    } catch (err) {
      setError(errorMessage(err, "Couldn't update your profile. Please try again."));
    }
  };

  return (
    <div className="profileUpdatePage">
      <div className="panel">
        <h1>Edit profile</h1>
        <div className="sideContainer">
          <img
            {...avatarPhoto(avatar || currentUser.avatar)}
            alt="Your profile photo"
            className="avatar"
          />
          <div className="upload">
            <UploadWidget
              options={{ multiple: false, maxImageFileSize: 2000000, folder: "avatars" }}
              onUpload={setAvatar}
              label="Upload a photo"
            />
            <small>Up to 2 MB. It&apos;s kept when you save your changes.</small>
          </div>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="item">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              defaultValue={currentUser.username}
            />
          </div>
          <div className="item">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              defaultValue={currentUser.email}
            />
          </div>
          <div className="item">
            <label htmlFor="password">New password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Leave empty to keep your password"
            />
          </div>
          <div className="item">
            <label htmlFor="currentPassword">Current password</label>
            <input
              id="currentPassword"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              placeholder="Needed to set a new password"
            />
          </div>
          <div className="submit">
            <button>Save changes</button>
            <Link to="/profile">Cancel</Link>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
        </form>
      </div>
    </div>
  );
}

export default ProfileUpdatePage;
