import { HttpError } from "./http.js";
import { checkPhoto } from "./photos.js";
import {
  optionalInt,
  optionalOneOf,
  optionalText,
  requireCoordinate,
  requireInt,
  requireOneOf,
  requireText,
} from "./validate.js";

// Allowed values (type and property match the enums in schema.prisma).
export const LISTING_TYPES = ["buy", "rent"];
export const PROPERTY_TYPES = ["apartment", "house", "condo", "land"];
export const UTILITIES = ["owner", "tenant", "shared"];
export const PET_POLICIES = ["allowed", "not-allowed"];
export const MAX_PHOTOS = 10;

// The description comes from a rich-text editor, whose "empty" is "<p><br></p>".
function checkDescription(value) {
  const desc = requireText(value, "Description", { max: 10000 });
  if (desc.replace(/<[^>]*>/g, "").trim() === "") {
    throw new HttpError(400, "Description is required");
  }
  return desc;
}

// Checks a listing as the listing form sends it ({ postData, postDetail }),
// new or edited, and returns only the fields a listing has, cleaned.
// Anything else in the request (an id, an owner, a date) is ignored.
// allowedPhotos: photos accepted wherever they're from (see photos.js),
// such as the ones a listing being edited already has.
export function checkListing({ postData, postDetail } = {}, { allowedPhotos = [] } = {}) {
  if (!postData || typeof postData !== "object" || !postDetail || typeof postDetail !== "object") {
    throw new HttpError(400, "The listing's details are missing");
  }
  const { images } = postData;
  if (!Array.isArray(images) || images.length === 0) {
    throw new HttpError(400, "Add at least one photo");
  }
  if (images.length > MAX_PHOTOS) {
    throw new HttpError(400, `Add at most ${MAX_PHOTOS} photos`);
  }

  return {
    post: {
      title: requireText(postData.title, "Title", { max: 120 }),
      price: requireInt(postData.price, "Price", { min: 0, max: 100000000 }),
      address: requireText(postData.address, "Address", { max: 200 }),
      city: requireText(postData.city, "City", { max: 100 }),
      bedroom: requireInt(postData.bedroom, "Bedrooms", { min: 0, max: 50 }),
      bathroom: requireInt(postData.bathroom, "Bathrooms", { min: 0, max: 50 }),
      latitude: requireCoordinate(postData.latitude, "Latitude", 90),
      longitude: requireCoordinate(postData.longitude, "Longitude", 180),
      type: requireOneOf(postData.type, "Type", LISTING_TYPES),
      property: requireOneOf(postData.property, "Property", PROPERTY_TYPES),
      images: images.map((url, i) => checkPhoto(url, `Photo ${i + 1}`, { allowed: allowedPhotos })),
    },
    detail: {
      desc: checkDescription(postDetail.desc),
      utilities: optionalOneOf(postDetail.utilities, "Utilities", UTILITIES),
      pet: optionalOneOf(postDetail.pet, "Pet policy", PET_POLICIES),
      income: optionalText(postDetail.income, "Income policy", { max: 200 }),
      size: optionalInt(postDetail.size, "Size", { min: 0, max: 1000000 }),
      school: optionalInt(postDetail.school, "School distance", { min: 0, max: 100000 }),
      bus: optionalInt(postDetail.bus, "Bus stop distance", { min: 0, max: 100000 }),
      restaurant: optionalInt(postDetail.restaurant, "Restaurant distance", { min: 0, max: 100000 }),
    },
  };
}
