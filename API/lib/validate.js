import { HttpError } from "./http.js";

// Input rules, checked on the server whatever the form already checked.
// Each function returns the cleaned value or throws a 400 with a readable message.

export function requireText(value, label, { min = 1, max }) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new HttpError(400, `${label} is required`);
  }
  const text = value.trim();
  if (text.length < min) {
    throw new HttpError(400, `${label} must be at least ${min} characters`);
  }
  if (text.length > max) {
    throw new HttpError(400, `${label} must be at most ${max} characters`);
  }
  return text;
}

const isBlank = (value) => value === undefined || value === null || value === "";

export function optionalText(value, label, { max }) {
  return isBlank(value) ? null : requireText(value, label, { max });
}

// Whole numbers, also from form strings like "3".
export function requireInt(value, label, { min, max }) {
  const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  if (!Number.isInteger(n)) throw new HttpError(400, `${label} must be a whole number`);
  if (n < min || n > max) throw new HttpError(400, `${label} must be between ${min} and ${max}`);
  return n;
}

export function optionalInt(value, label, range) {
  return isBlank(value) ? null : requireInt(value, label, range);
}

export function requireOneOf(value, label, allowed) {
  if (!allowed.includes(value)) {
    throw new HttpError(400, `${label} must be one of: ${allowed.join(", ")}`);
  }
  return value;
}

export function optionalOneOf(value, label, allowed) {
  return isBlank(value) ? null : requireOneOf(value, label, allowed);
}

// Latitude (limit 90) or longitude (limit 180), kept as text like the schema.
export function requireCoordinate(value, label, limit) {
  const n = isBlank(value) ? NaN : Number(value);
  if (!Number.isFinite(n) || Math.abs(n) > limit) {
    throw new HttpError(400, `${label} must be a number between -${limit} and ${limit}`);
  }
  return String(n);
}

export function checkUsername(value) {
  const username = requireText(value, "Username", { min: 3, max: 20 });
  if (!/^[A-Za-z0-9._-]+$/.test(username)) {
    throw new HttpError(
      400,
      "Username can only contain letters, numbers, dots, dashes and underscores"
    );
  }
  return username;
}

export function checkEmail(value) {
  const email = requireText(value, "Email", { max: 254 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, "Enter a valid email address");
  }
  return email;
}

// Image links are shown in <img> tags, so only https links are accepted.
export function checkImageUrl(value, label) {
  const url = requireText(value, label, { max: 500 });
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new HttpError(400, `${label} must be a link to an image`);
  }
  if (parsed.protocol !== "https:") {
    throw new HttpError(400, `${label} must be an https link`);
  }
  return url;
}

// bcrypt only reads the first 72 bytes, so longer passwords are refused
// rather than silently cut.
export function checkNewPassword(value) {
  if (typeof value !== "string" || value.length < 8) {
    throw new HttpError(400, "Password must be at least 8 characters");
  }
  if (Buffer.byteLength(value) > 72) {
    throw new HttpError(400, "Password must be at most 72 bytes long");
  }
  return value;
}
