import "./singlePage.scss";
import Slider from "../../components/slider/Slider";
import Map from "../../components/map/Map";
import Price from "../../components/price/Price";
import DeleteListing from "../../components/deleteListing/DeleteListing";
import { Link, useLoaderData, useNavigate } from "react-router-dom";
import DOMPurify from "dompurify";
import {
  Bath,
  BedDouble,
  Bookmark,
  Bus,
  GraduationCap,
  MapPin,
  MessageSquare,
  PawPrint,
  Pencil,
  Plug,
  Ruler,
  Trash2,
  Utensils,
  Wallet,
} from "lucide-react";
import { distance, plural, TYPE_LABELS } from "../../lib/format";
import { useListingActions } from "../../lib/useListingActions";
import { avatar } from "../../lib/photos";

const UTILITIES = {
  owner: "Owner is responsible",
  tenant: "Tenant is responsible",
  shared: "Shared",
};
const PETS = { allowed: "Pets allowed", "not-allowed": "No pets" };
const NOT_GIVEN = "Not specified";
const given = (value) => value !== null && value !== undefined;

// Going from one listing to another keeps this page mounted; the key
// starts each listing afresh (its saved state, any error).
function SinglePage() {
  const post = useLoaderData();
  return <Listing key={post.id} post={post} />;
}

// A label and its value, with an icon.
function Feature({ Icon, label, value }) {
  return (
    <li className="feature">
      <span className="icon">
        <Icon size={20} />
      </span>
      <div className="featureText">
        <span>{label}</span>
        <p>{value}</p>
      </div>
    </li>
  );
}

// The photos and title across the top; below them the details, and beside
// them the price, the owner and the buttons, which stay in view. On your
// own listing the buttons change it instead.
function Listing({ post }) {
  const detail = post.postDetail;
  const { saved, isSaving, error, isOwn, toggleSave, messageOwner } = useListingActions(post);
  const navigate = useNavigate();

  const general = [
    { Icon: Plug, label: "Utilities", value: UTILITIES[detail.utilities] ?? NOT_GIVEN },
    { Icon: PawPrint, label: "Pet policy", value: PETS[detail.pet] ?? NOT_GIVEN },
    { Icon: Wallet, label: "Income policy", value: detail.income || NOT_GIVEN },
  ];
  const nearby = [
    { Icon: GraduationCap, label: "School", metres: detail.school },
    { Icon: Bus, label: "Bus stop", metres: detail.bus },
    { Icon: Utensils, label: "Restaurant", metres: detail.restaurant },
  ];
  const hasNearby = nearby.some((place) => given(place.metres));

  return (
    <div className="singlePage">
      <div className="post">
        <h1>{post.title}</h1>
        <p className="address">
          <MapPin size={16} />
          <span>
            {post.address}, {post.city}
          </span>
        </p>
      </div>
      <Slider images={post.images} title={post.title} />
      <div className="columns">
        <div className="details">
          <ul className="sizes">
            <li className="size">
              <BedDouble size={20} />
              {plural(post.bedroom, "bedroom")}
            </li>
            <li className="size">
              <Bath size={20} />
              {plural(post.bathroom, "bathroom")}
            </li>
            {given(detail.size) && (
              <li className="size">
                <Ruler size={20} />
                {detail.size.toLocaleString("en-US")} sqft
              </li>
            )}
          </ul>
          <section aria-labelledby="about-title">
            <h2 id="about-title">About this home</h2>
            <div
              className="description"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(detail.desc),
              }}
            ></div>
          </section>
          <section className="features" aria-labelledby="general-title">
            <h2 id="general-title">General</h2>
            <ul className="listVertical">
              {general.map((item) => (
                <Feature key={item.label} {...item} />
              ))}
            </ul>
          </section>
          {hasNearby && (
            <section className="nearby" aria-labelledby="nearby-title">
              <h2 id="nearby-title">Nearby places</h2>
              <ul className="listHorizontal">
                {nearby.map(({ Icon, label, metres }) => (
                  <Feature
                    key={label}
                    Icon={Icon}
                    label={label}
                    value={given(metres) ? `${distance(metres)} away` : NOT_GIVEN}
                  />
                ))}
              </ul>
            </section>
          )}
          <section aria-labelledby="location-title">
            <h2 id="location-title">Location</h2>
            <div className="mapContainer">
              <Map items={[post]} />
            </div>
          </section>
        </div>
        <aside className="summary" aria-label="Price and owner">
          <div className="priceRow">
            <Price price={post.price} type={post.type} />
            <span className={`tag ${post.type}`}>{TYPE_LABELS[post.type]}</span>
          </div>
          <div className="user">
            <img {...avatar(post.user.avatar)} alt="" />
            <div>
              <span className="label">{isOwn ? "Your listing" : "Listed by"}</span>
              <span className="name">{post.user.username}</span>
            </div>
          </div>
          <div className="buttons">
            {isOwn ? (
              <>
                <Link className="edit" to={`/${post.id}/edit`}>
                  <Pencil size={18} />
                  Edit listing
                </Link>
                {/* The profile then takes this page's place: Back doesn't
                    return to a listing that's gone. */}
                <DeleteListing post={post} className="delete" onDeleted={() => navigate("/profile", { replace: true })}>
                  <Trash2 size={18} />
                  Delete listing
                </DeleteListing>
              </>
            ) : (
              <>
                <button className="message" onClick={messageOwner}>
                  <MessageSquare size={18} />
                  Send a message
                </button>
                <button
                  className={saved ? "save saved" : "save"}
                  onClick={toggleSave}
                  disabled={isSaving}
                  aria-pressed={saved}
                >
                  <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
                  {saved ? "Saved" : "Save this home"}
                </button>
              </>
            )}
          </div>
          {error && <p className="error" role="alert">{error}</p>}
        </aside>
      </div>
    </div>
  );
}

export default SinglePage;
