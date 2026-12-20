import "./singlePage.scss";
import Slider from "../../components/slider/Slider";
import Map from "../../components/map/Map";
import { useLoaderData, useLocation, useNavigate } from "react-router-dom";
import DOMPurify from "dompurify";
import { useContext, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import apiRequest, { errorMessage } from "../../lib/apiRequest";
import { distance, formatPrice, plural, TYPE_LABELS } from "../../lib/format";

const UTILITIES = {
  owner: "Owner is responsible",
  tenant: "Tenant is responsible",
  shared: "Shared",
};
const PETS = { allowed: "Pets allowed", "not-allowed": "No pets" };
const NOT_GIVEN = "Not specified";

function SinglePage() {
  const post = useLoaderData();
  const detail = post.postDetail;
  const [saved, setSaved] = useState(post.isSaved);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const { currentUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  // Signed-out visitors sign in first, and come back here.
  const signInFirst = () => navigate("/login", { state: { from: location.pathname } });

  const handleSave = async () => {
    if (!currentUser) return signInFirst();

    setError("");
    setIsSaving(true);
    setSaved(prev => !prev);
    try {
      await apiRequest.post("/users/save", { postId: post.id });
    } catch (err) {
      setSaved(prev => !prev);
      setError(errorMessage(err, "Couldn't save this home. Please try again."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendMessage = async () => {
    if (!currentUser) return signInFirst();

    setError("");
    try {
      // Starts a chat with the post's owner, or returns the existing one.
      const res = await apiRequest.post("/chats", { receiverId: post.userId });
      navigate("/profile", { state: { openChatId: res.data.id } });
    } catch (err) {
      setError(errorMessage(err, "Couldn't start a conversation. Please try again."));
    }
  };

  const isOwnPost = currentUser?.id === post.userId;

  const nearby = [
    { icon: "/school.png", label: "School", metres: detail.school },
    { icon: "/bus.png", label: "Bus stop", metres: detail.bus },
    { icon: "/restaurant.png", label: "Restaurant", metres: detail.restaurant },
  ];
  const hasNearby = nearby.some((place) => place.metres !== null && place.metres !== undefined);

  return (
    <div className="singlePage">
      <div className="details">
        <div className="wrapper">
          <Slider images={post.images} />
          <div className="info">
            <div className="top">
              <div className="post">
                <h1>{post.title}</h1>
                <div className="address">
                  <img src="/pin.png" alt="" />
                  <span>{post.address}</span>
                </div>
                <div className="priceRow">
                  <div className="price">{formatPrice(post.price, post.type)}</div>
                  <span className={`tag ${post.type}`}>{TYPE_LABELS[post.type]}</span>
                </div>
              </div>
              <div className="user">
                <img src={post.user.avatar || "/noavatar.jpg"} alt="" />
                <span>{post.user.username}</span>
              </div>
            </div>
            <div
              className="bottom"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(detail.desc),
              }}
            ></div>
          </div>
        </div>
      </div>
      <div className="features">
        <div className="wrapper">
          <p className="title">General</p>
          <div className="listVertical">
            <div className="feature">
              <img src="/utility.png" alt="" />
              <div className="featureText">
                <span>Utilities</span>
                <p>{UTILITIES[detail.utilities] ?? NOT_GIVEN}</p>
              </div>
            </div>
            <div className="feature">
              <img src="/pet.png" alt="" />
              <div className="featureText">
                <span>Pet Policy</span>
                <p>{PETS[detail.pet] ?? NOT_GIVEN}</p>
              </div>
            </div>
            <div className="feature">
              <img src="/fee.png" alt="" />
              <div className="featureText">
                <span>Income Policy</span>
                <p>{detail.income || NOT_GIVEN}</p>
              </div>
            </div>
          </div>
          <p className="title">Sizes</p>
          <div className="sizes">
            {detail.size !== null && detail.size !== undefined && (
              <div className="size">
                <img src="/size.png" alt="" />
                <span>{detail.size} sqft</span>
              </div>
            )}
            <div className="size">
              <img src="/bed.png" alt="" />
              <span>{plural(post.bedroom, "bedroom")}</span>
            </div>
            <div className="size">
              <img src="/bath.png" alt="" />
              <span>{plural(post.bathroom, "bathroom")}</span>
            </div>
          </div>
          {hasNearby && (
            <>
              <p className="title">Nearby Places</p>
              <div className="listHorizontal">
                {nearby.map((place) => (
                  <div className="feature" key={place.label}>
                    <img src={place.icon} alt="" />
                    <div className="featureText">
                      <span>{place.label}</span>
                      <p>{place.metres !== null && place.metres !== undefined ? `${distance(place.metres)} away` : NOT_GIVEN}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          <p className="title">Location</p>
          <div className="mapContainer">
            <Map items={[post]} />
          </div>
          <div className="buttons">
            {!isOwnPost && (
              <button onClick={handleSendMessage}>
                <img src="/chat.png" alt="" />
                Send a Message
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={isSaving}
              aria-pressed={saved}
              style={{backgroundColor: saved ? "#fece51" : "white"}}
            >
              <img src="/save.png" alt="" />
              {saved ? "Place Saved" : "Save the Place"}
            </button>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
        </div>
      </div>
    </div>
  );
}

export default SinglePage;
