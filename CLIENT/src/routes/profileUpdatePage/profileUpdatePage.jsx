import "./profileUpdatePage.scss";
import { useContext, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import apiRequest, { errorMessage } from "../../lib/apiRequest";
import { useNavigate } from "react-router-dom";
import UploadWidget from "../../components/uploadWidget/UploadWidget";
import { CLOUDINARY } from "../../lib/config";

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
      <div className="formContainer">
        <form onSubmit={handleSubmit}>
          <h1>Update Profile</h1>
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
          <button>Update</button>
          {error && <p className="error" role="alert">{error}</p>}
        </form>
      </div>
      <div className="sideContainer">
        <img
          src={avatar || currentUser.avatar || "/noavatar.jpg"}
          alt="Your profile photo"
          className="avatar"
        />
        <UploadWidget
          config={{ ...CLOUDINARY, multiple: false, maxImageFileSize: 2000000, folder: "avatars" }}
          onUpload={setAvatar}
          label="Upload a photo"
        />
      </div>
    </div>
  );
}

export default ProfileUpdatePage;
