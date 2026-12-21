import "../card/card.scss";
import "./list.scss";
import { useLocation } from "react-router-dom";
import { entryOf, recall } from "../../lib/pageMemory";

// A card's shape in grey: the same boxes as a Card, with bars for its text.
function PlaceholderCard() {
  return (
    <div className="card placeholder">
      <div className="imageContainer" />
      <div className="textContainer">
        <p className="price"><span className="bar" style={{ width: "40%" }}>&nbsp;</span></p>
        <p className="title"><span className="bar" style={{ width: "85%" }}>&nbsp;</span></p>
        <p className="address"><span className="bar" style={{ width: "65%" }}>&nbsp;</span></p>
        <div className="bottom">
          <span className="bar" style={{ width: "35%" }}>&nbsp;</span>
        </div>
      </div>
    </div>
  );
}

// Where a List will be, while it loads: placeholder cards, as many as the
// list had last time on this page (going Back, say), else `count`, in as
// much room. The page keeps its shape as the list comes in, and Back
// returns to the same place on it.
function LoadingList({ place, count = 4, label = "Loading homes…" }) {
  const entry = entryOf(useLocation());
  const last = place ? recall(entry, place) : undefined;
  const cards = last?.count ?? count;

  return (
    <div className="loadingList" style={last?.height ? { minHeight: last.height } : undefined}>
      <p className="visuallyHidden">{label}</p>
      {cards > 0 && (
        <div className="list" aria-hidden="true">
          {Array.from({ length: cards }, (_, index) => <PlaceholderCard key={index} />)}
        </div>
      )}
    </div>
  );
}

export default LoadingList;
