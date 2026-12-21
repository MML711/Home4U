import { Link } from "react-router-dom";
import "./card.scss";
import { formatPrice, plural, TYPE_LABELS } from "../../lib/format";
import { useListingActions } from "../../lib/useListingActions";

function Card({item}) {
    const { saved, isSaving, error, isOwn, toggleSave, messageOwner } = useListingActions(item);

    return (
        <div className="card">
            {/* The title links to the listing too; this one is for the mouse. */}
            <Link to={`/${item.id}`} className="imageContainer" aria-hidden="true" tabIndex={-1}>
                <img src={item.images[0]} alt="" />
            </Link>
        <div className="textContainer">
            <h2 className="title">
            <Link to={`/${item.id}`}>{item.title}</Link>
            </h2>
            <p className="address">
                <img src="/pin.png" alt="" />
                <span>{item.address}</span>
            </p>
            <div className="priceRow">
                <p className="price">{formatPrice(item.price, item.type)}</p>
                <span className={`tag ${item.type}`}>{TYPE_LABELS[item.type]}</span>
            </div>
            <div className="bottom">
                <div className="features">
                    <div className="feature">
                        <img src="/bed.png" alt="" />
                        <span>{plural(item.bedroom, "bedroom")}</span>
                    </div>
                    <div className="feature">
                        <img src="/bath.png" alt="" />
                        <span>{plural(item.bathroom, "bathroom")}</span>
                    </div>
                </div>
                {/* Your own listings can't be saved or messaged about. */}
                {!isOwn && (
                    <div className="icons">
                        <button
                            type="button"
                            className={saved ? "icon saved" : "icon"}
                            onClick={toggleSave}
                            disabled={isSaving}
                            aria-pressed={saved}
                            aria-label={`Save ${item.title}`}
                            title={saved ? "Saved" : "Save"}
                        >
                            <img src="/save.png" alt="" />
                        </button>
                        <button
                            type="button"
                            className="icon"
                            onClick={messageOwner}
                            aria-label={`Message the owner of ${item.title}`}
                            title="Message the owner"
                        >
                            <img src="/chat.png" alt="" />
                        </button>
                    </div>
                )}
            </div>
            {error && <p className="error" role="alert">{error}</p>}
        </div>
        </div>
    )
}

export default Card;
