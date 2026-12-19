// Where the API runs. Set VITE_API_URL in CLIENT/.env to use another address.
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8800";

// The Cloudinary account and upload preset that photos go to.
export const CLOUDINARY = {
  cloudName: "dhgtitrl5",
  uploadPreset: "real-estate",
};
