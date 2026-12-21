import "./card.scss";
import { Link } from "react-router-dom";
import { Bookmark, MapPin, MessageSquare, Pencil } from "lucide-react";
import Price from "../price/Price";
import { plural, TYPE_LABELS } from "../../lib/format";
import { useListingActions } from "../../lib/useListingActions";

// A listing as a card: its photo, price, title and address, with Save and
// Message on other people's listings and Edit on your own. Anywhere else on
// the card opens the listing. headingLevel: 2 on the list page, 3 under a
// section's heading.
function Card({ item, headingLevel = 2 }) {
  const { saved, isSaving, error, isOwn, toggleSave, messageOwner } = useListingActions(item);
  const Title = `h${headingLevel}`;

  return (
    <article className="card">
      <div className="imageContainer">
        <img src={item.images[0]} alt="" loading="lazy" />
        <span className={`tag ${item.type}`}>{TYPE_LABELS[item.type]}</span>
        {/* Your own listings can't be saved or messaged about. */}
        {!isOwn && (
          <button
            type="button"
            className={saved ? "save saved" : "save"}
            onClick={toggleSave}
            disabled={isSaving}
            aria-pressed={saved}
            aria-label={`Save ${item.title}`}
            title={saved ? "Saved" : "Save"}
          >
            <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
          </button>
        )}
      </div>
      <div className="textContainer">
        <Price price={item.price} type={item.type} />
        <Title className="title">
          <Link to={`/${item.id}`}>{item.title}</Link>
        </Title>
        <p className="address">
          <MapPin size={14} />
          <span>{item.address}</span>
        </p>
        <div className="bottom">
          <p className="features">
            {plural(item.bedroom, "bed")} · {plural(item.bathroom, "bath")}
          </p>
          {isOwn ? (
            <div className="ownActions">
              <Link to={`/${item.id}/edit`} className="iconButton" aria-label={`Edit ${item.title}`} title="Edit">
                <Pencil size={18} />
              </Link>
            </div>
          ) : (
            <button
              type="button"
              className="message"
              onClick={messageOwner}
              aria-label={`Message the owner of ${item.title}`}
            >
              <MessageSquare size={16} />
              Message
            </button>
          )}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </article>
  );
}

export default Card;
