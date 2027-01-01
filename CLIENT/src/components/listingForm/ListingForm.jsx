import "./listingForm.scss";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import UploadWidget from "../uploadWidget/UploadWidget";
import { Check, X } from "lucide-react";
import apiRequest, { errorMessage } from "../../lib/apiRequest";
import { metresToMiles, milesToMetres } from "../../lib/format";
import { thumbnail } from "../../lib/photos";

// As in API/lib/listing.js, which checks everything again.
const MAX_PHOTOS = 10;

// The editor (Quill 2) gives every space as "&nbsp;", which stops a long
// description from wrapping on the listing page. Plain spaces go instead.
const plainSpaces = (html) => html.replaceAll("&nbsp;", " ");

// The editor's "empty" is "<p><br></p>".
const isEmptyHtml = (html) => plainSpaces(html).replace(/<[^>]*>/g, "").trim() === "";

// The form for a new listing, or for editing one (pass `listing`).
// onSubmit gets { postData, postDetail } as the API expects them; if it
// throws, the form shows why. cancelTo: where Cancel goes, if there's one.
function ListingForm({ title, submitLabel, listing, onSubmit, cancelTo }) {
  const detail = listing?.postDetail ?? {};
  const [desc, setDesc] = useState(detail.desc ?? "");
  const [images, setImages] = useState(listing?.images ?? []);
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);
  // Without photo uploads, photos are picked from the API's sample photos
  // ({ url, description }); every listing needs at least one.
  const [uploadsOff, setUploadsOff] = useState(false);
  const [samples, setSamples] = useState([]);
  const [samplesError, setSamplesError] = useState("");

  useEffect(() => {
    if (!uploadsOff) return;
    let current = true;
    apiRequest.get("/uploads/samples").then(
      (res) => current && setSamples(res.data),
      (err) => current && setSamplesError(errorMessage(err, "Couldn't load the sample photos. Please reload the page."))
    );
    return () => {
      current = false;
    };
  }, [uploadsOff]);

  // Quill's editor and its "Normal" style picker have no names for screen
  // readers; give them some.
  const quillRef = useRef(null);
  useEffect(() => {
    const quill = quillRef.current?.getEditor();
    if (!quill) return;
    quill.root.setAttribute("aria-labelledby", "desc-label");
    const toolbar = quill.getModule("toolbar")?.container;
    toolbar?.querySelectorAll(".ql-picker-label").forEach((el) => el.setAttribute("aria-label", "Text style"));
  }, []);

  const addImage = (url) =>
    setImages((prev) => (prev.length < MAX_PHOTOS ? [...prev, url] : prev));
  const removeImage = (index) =>
    setImages((prev) => prev.filter((_, i) => i !== index));
  // A sample photo is added, or taken out again if it's already in.
  const toggleSample = (url) =>
    images.includes(url) ? setImages((prev) => prev.filter((image) => image !== url)) : addImage(url);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (isEmptyHtml(desc)) return setError("Add a description.");
    if (images.length === 0) return setError("Add at least one photo.");

    // Numbers go as typed: the API reads "3" as 3, and an empty optional
    // field as "not given".
    const inputs = Object.fromEntries(new FormData(e.target));
    // Distances are typed in miles and sent in metres. One left as the
    // form showed it keeps its exact metres (the miles shown are rounded).
    const metres = (name) => {
      const miles = inputs[name];
      if (miles === "") return "";
      if (miles === String(metresToMiles(detail[name]))) return String(detail[name]);
      return milesToMetres(miles);
    };
    setIsSending(true);
    try {
      await onSubmit({
        postData: {
          title: inputs.title,
          price: inputs.price,
          address: inputs.address,
          city: inputs.city,
          bedroom: inputs.bedroom,
          bathroom: inputs.bathroom,
          type: inputs.type,
          property: inputs.property,
          latitude: inputs.latitude,
          longitude: inputs.longitude,
          images,
        },
        postDetail: {
          desc: plainSpaces(desc),
          utilities: inputs.utilities,
          pet: inputs.pet,
          income: inputs.income,
          size: inputs.size,
          school: metres("school"),
          bus: metres("bus"),
          restaurant: metres("restaurant"),
        },
      });
    } catch (err) {
      setError(errorMessage(err, "Couldn't save the listing. Please try again."));
      setIsSending(false);
    }
  };

  return (
    <div className="listingForm">
      <div className="formContainer">
        <h1>{title}</h1>
        <form onSubmit={handleSubmit}>
          <fieldset>
            <legend>The basics</legend>
            <div className="fields">
              <div className="item wide">
                <label htmlFor="title">Title</label>
                <input id="title" name="title" type="text" required maxLength={120} defaultValue={listing?.title} />
              </div>
              <div className="item">
                <label htmlFor="type">Type</label>
                <select id="type" name="type" defaultValue={listing?.type ?? "rent"}>
                  <option value="rent">For rent</option>
                  <option value="buy">For sale</option>
                </select>
              </div>
              <div className="item">
                <label htmlFor="property">Property</label>
                <select id="property" name="property" defaultValue={listing?.property ?? "apartment"}>
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="condo">Condo</option>
                  <option value="land">Land</option>
                </select>
              </div>
              <div className="item">
                <label htmlFor="price">Price ($)</label>
                <input id="price" name="price" type="number" required min={0} max={100000000} step={1} defaultValue={listing?.price} aria-describedby="price-hint" />
                <small id="price-hint">For rent: the monthly rent.</small>
              </div>
              <div className="item">
                <label htmlFor="bedroom">Bedrooms</label>
                <input id="bedroom" name="bedroom" type="number" required min={0} max={50} step={1} defaultValue={listing?.bedroom} />
              </div>
              <div className="item">
                <label htmlFor="bathroom">Bathrooms</label>
                <input id="bathroom" name="bathroom" type="number" required min={0} max={50} step={1} defaultValue={listing?.bathroom} />
              </div>
              <div className="item">
                <label htmlFor="size">Total size (sqft)</label>
                <input id="size" name="size" type="number" min={0} max={1000000} step={1} placeholder="Optional" defaultValue={detail.size ?? ""} />
              </div>
            </div>
          </fieldset>
          <fieldset className="description">
            <legend id="desc-label">Description</legend>
            <ReactQuill ref={quillRef} theme="snow" onChange={setDesc} value={desc} />
          </fieldset>
          <fieldset>
            <legend>Location</legend>
            <div className="fields">
              <div className="item wide">
                <label htmlFor="address">Address</label>
                <input id="address" name="address" type="text" required maxLength={200} defaultValue={listing?.address} />
              </div>
              <div className="item">
                <label htmlFor="city">City or borough</label>
                <input id="city" name="city" type="text" required maxLength={100} defaultValue={listing?.city} />
              </div>
              <div className="item">
                <label htmlFor="latitude">Latitude</label>
                <input id="latitude" name="latitude" type="number" required min={-90} max={90} step="any" defaultValue={listing?.latitude} aria-describedby="coords-hint" />
              </div>
              <div className="item">
                <label htmlFor="longitude">Longitude</label>
                <input id="longitude" name="longitude" type="number" required min={-180} max={180} step="any" defaultValue={listing?.longitude} aria-describedby="coords-hint" />
              </div>
              <p className="hint" id="coords-hint">
                Where the pin goes on the map, e.g. 40.7312 and -73.9951.
                Right-click the place on an online map to copy its coordinates.
              </p>
            </div>
          </fieldset>
          <fieldset>
            <legend>Details</legend>
            <div className="fields">
              <div className="item">
                <label htmlFor="utilities">Utilities</label>
                <select id="utilities" name="utilities" defaultValue={detail.utilities ?? "owner"}>
                  <option value="owner">Owner is responsible</option>
                  <option value="tenant">Tenant is responsible</option>
                  <option value="shared">Shared</option>
                </select>
              </div>
              <div className="item">
                <label htmlFor="pet">Pets</label>
                <select id="pet" name="pet" defaultValue={detail.pet ?? "allowed"}>
                  <option value="allowed">Allowed</option>
                  <option value="not-allowed">Not allowed</option>
                </select>
              </div>
              <div className="item">
                <label htmlFor="income">Income policy</label>
                <input id="income" name="income" type="text" maxLength={200} placeholder="Optional" defaultValue={detail.income ?? ""} />
              </div>
            </div>
          </fieldset>
          <fieldset>
            <legend>Nearby places</legend>
            <div className="fields">
              <div className="item">
                <label htmlFor="school">School (miles away)</label>
                <input id="school" name="school" type="number" min={0} max={60} step="any" placeholder="Optional" defaultValue={metresToMiles(detail.school)} />
              </div>
              <div className="item">
                <label htmlFor="bus">Bus stop (miles away)</label>
                <input id="bus" name="bus" type="number" min={0} max={60} step="any" placeholder="Optional" defaultValue={metresToMiles(detail.bus)} />
              </div>
              <div className="item">
                <label htmlFor="restaurant">Restaurant (miles away)</label>
                <input id="restaurant" name="restaurant" type="number" min={0} max={60} step="any" placeholder="Optional" defaultValue={metresToMiles(detail.restaurant)} />
              </div>
            </div>
          </fieldset>
          <fieldset className="sideContainer">
            <legend>Photos</legend>
            <p>
              {images.length} of {MAX_PHOTOS}. The first one is shown on the
              listing&apos;s card.
            </p>
            <div className="photos">
              {images.map((image, index) => (
                <div className="photo" key={image + index}>
                  <img {...thumbnail(image, 500)} alt={`Photo ${index + 1}`} />
                  <button type="button" onClick={() => removeImage(index)} aria-label={`Remove photo ${index + 1}`}>
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
            <UploadWidget
              options={{ multiple: true, maxFiles: MAX_PHOTOS, folder: "posts" }}
              onUpload={addImage}
              onUnavailable={() => setUploadsOff(true)}
              disabled={images.length >= MAX_PHOTOS}
            />
            {uploadsOff && (
              <div className="samples">
                <p id="samples-label">Pick from these sample photos instead.</p>
                <div className="sampleGrid" role="group" aria-labelledby="samples-label">
                  {samples.map((sample) => {
                    const chosen = images.includes(sample.url);
                    return (
                      <button
                        type="button"
                        key={sample.url}
                        className="sample"
                        aria-pressed={chosen}
                        onClick={() => toggleSample(sample.url)}
                        disabled={!chosen && images.length >= MAX_PHOTOS}
                      >
                        <img {...thumbnail(sample.url, 240)} alt={sample.description} />
                        {chosen && (
                          <span className="chosen">
                            <Check size={14} strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {samplesError && <p className="error" role="alert">{samplesError}</p>}
              </div>
            )}
          </fieldset>
          <div className="submit">
            <button className="sendButton" disabled={isSending}>
              {isSending ? "Saving..." : submitLabel}
            </button>
            {cancelTo && <Link to={cancelTo} className="cancel">Cancel</Link>}
            {error && <p className="error" role="alert">{error}</p>}
          </div>
        </form>
      </div>
    </div>
  );
}

export default ListingForm;
