import { HttpError } from "./http.js";
import { checkImageUrl } from "./validate.js";
import { samplePhotos } from "../prisma/demo-data.js";

const sampleUrls = new Set(samplePhotos.map((sample) => sample.url));

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// A photo uploaded to this site's Cloudinary account, linked as the upload
// widget gives it: https://res.cloudinary.com/<cloud>/image/upload/v<version>/<name>.
// Nothing may come between "upload/" and the version: Cloudinary reads that
// part as changes to make to the picture, such as text written over it.
function isOwnUpload(url) {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  if (!cloud) return false;
  const shape = new RegExp(
    `^https://res\\.cloudinary\\.com/${escapeRegExp(cloud)}/image/upload/v\\d+/[^?#\\s]+$`
  );
  // A link that browsers read as another one (with "/../" in it, say) is
  // refused: it's not the link that was checked.
  return shape.test(url) && new URL(url).href === url;
}

// Photos come from two places: uploads to this site's Cloudinary account
// (signed by the API, see cloudinary.js) and the sample photos. A link to
// any other picture is refused, so nobody can show a picture of their own
// choosing on the site by calling the API directly.
// allowed: photos accepted wherever they're from, such as the ones a
// listing already has. samples: whether the sample photos count (not for
// profile photos).
export function checkPhoto(value, label, { allowed = [], samples = true } = {}) {
  const url = checkImageUrl(value, label);
  if (allowed.includes(url) || isOwnUpload(url) || (samples && sampleUrls.has(url))) return url;
  throw new HttpError(
    400,
    samples ? `${label} must be uploaded here or be one of the sample photos` : `${label} must be uploaded here`
  );
}
