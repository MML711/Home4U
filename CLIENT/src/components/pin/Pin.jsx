import "./pin.scss";
import { Marker, Popup } from "react-leaflet";
import { Link } from "react-router-dom";
import { formatPrice, plural } from "../../lib/format";

function Pin({ item }) {
  return (
    <Marker position={[item.latitude, item.longitude]}>
      <Popup>
        <div className="popupContainer">
          <img src={item.images[0]} alt="" />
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
