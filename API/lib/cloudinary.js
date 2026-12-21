import { createHash } from "node:crypto";
import { HttpError } from "./http.js";

// Photos go from the browser straight to Cloudinary, but only with a
// signature from the API, which it gives to signed-in users. The API secret
// never leaves the server, and Cloudinary refuses unsigned uploads once the
// upload preset is set to "Signed".
function settings() {
  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
    uploadPreset: process.env.CLOUDINARY_UPLOAD_PRESET,
  };
}

export const uploadsConfigured = () => Object.values(settings()).every(Boolean);

// What the client needs to open the upload widget. The API key isn't a
// secret: it goes with every upload.
export function uploadConfig() {
  if (!uploadsConfigured()) throw new HttpError(503, "Photo uploads aren't set up on this server");
  const { cloudName, apiKey, uploadPreset } = settings();
  return { cloudName, apiKey, uploadPreset };
}

// The folders the client uploads to: listing photos and profile photos.
const FOLDERS = ["posts", "avatars"];

// Cloudinary accepts a signature for an hour after its timestamp. The API
// signs only timestamps close to now, so nobody can collect signatures for
// later.
const MAX_CLOCK_DIFFERENCE_S = 15 * 60;

// Cloudinary's request signature: the parameters sorted by name, written
// as name=value and joined with "&", then the API secret, hashed with SHA-1.
// https://cloudinary.com/documentation/authentication_signatures
export function signParams(params, apiSecret) {
  const text = Object.keys(params)
    .sort()
    .map((name) => `${name}=${params[name]}`)
    .join("&");
  return createHash("sha1").update(text + apiSecret).digest("hex");
}

// Signs what the upload widget asks to sign, after checking it's an upload
// our widget would make: our preset, one of our folders, a current
// timestamp, and nothing else. Anything more, such as a public_id that
// would replace an existing photo, is refused.
export function signUploadParams(params, now = Date.now()) {
  const { apiSecret, uploadPreset } = settings();
  if (!uploadsConfigured()) throw new HttpError(503, "Photo uploads aren't set up on this server");
  if (!params || typeof params !== "object" || Array.isArray(params)) {
    throw new HttpError(400, "Nothing to sign");
  }
  const allowed = ["timestamp", "source", "upload_preset", "folder"];
  const other = Object.keys(params).filter((name) => !allowed.includes(name));
  if (other.length) throw new HttpError(400, `Can't sign ${other.join(", ")}`);
  if (params.upload_preset !== uploadPreset) throw new HttpError(400, "Wrong upload preset");
  if (params.source !== undefined && params.source !== "uw") throw new HttpError(400, "Wrong upload source");
  if (params.folder !== undefined && !FOLDERS.includes(params.folder)) throw new HttpError(400, "Wrong upload folder");

  const timestamp = Number(params.timestamp);
  if (!Number.isInteger(timestamp) || String(params.timestamp) !== String(timestamp)) {
    throw new HttpError(400, "Invalid timestamp");
  }
  if (Math.abs(timestamp - now / 1000) > MAX_CLOCK_DIFFERENCE_S) {
    throw new HttpError(400, "Your device's clock is off. Check its date and time, then try again.");
  }
  return signParams(params, apiSecret);
}
