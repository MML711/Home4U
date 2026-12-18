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
