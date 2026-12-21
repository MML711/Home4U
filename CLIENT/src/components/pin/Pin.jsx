import "./pin.scss";
import { useMemo } from "react";
import { Marker, Popup } from "react-leaflet";
import { divIcon } from "leaflet";
import { Link } from "react-router-dom";
import { formatPrice, plural } from "../../lib/format";
import { thumbnail } from "../../lib/photos";

const compact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

// The pin shows the price, "$4.6K" or "$1.9M"; screen readers also hear
// the title. Built as elements, so a title can't add HTML to the page.
function priceIcon(item) {
  const label = document.createElement("span");
  label.className = "label";
  label.textContent = compact.format(item.price);
  const title = document.createElement("span");
  title.className = "visuallyHidden";
  title.textContent = `, ${item.title}`;
  label.append(title);
  return divIcon({
    className: `pricePin ${item.type}`,
    html: label,
    iconSize: [80, 32],
    iconAnchor: [40, 32],
    popupAnchor: [0, -30],
  });
}

function Pin({ item }) {
  const icon = useMemo(() => priceIcon(item), [item]);
  return (
    <Marker position={[item.latitude, item.longitude]} icon={icon}>
      <Popup>
        <div className="popupContainer">
          <img {...thumbnail(item.images[0], 200)} alt="" />
          <div className="textContainer">
            <Link to={`/${item.id}`}>{item.title}</Link>
            <span>{plural(item.bedroom, "bedroom")}</span>
            <b>{formatPrice(item.price, item.type)}</b>
          </div>
        </div>
      </Popup>
    </Marker>
  );
}

export default Pin;
