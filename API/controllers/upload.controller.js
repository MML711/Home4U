import { sendError } from "../lib/http.js";
import { signUploadParams, uploadConfig } from "../lib/cloudinary.js";
import { samplePhotos } from "../prisma/demo-data.js";

// GET /api/uploads/config: the Cloudinary account and preset for the widget.
export const getUploadConfig = (req, res) => {
  try {
    res.status(200).json(uploadConfig());
  } catch (err) {
    sendError(res, err, "Failed to get the upload settings!");
  }
};

// GET /api/uploads/samples: photos to pick for a listing instead of
// uploading, for a site with uploads turned off: [{ url, description }].
export const getSamplePhotos = (req, res) => {
  res.status(200).json(samplePhotos);
};

// POST /api/uploads/signature { paramsToSign }: a signature for one upload.
export const signUpload = (req, res) => {
  try {
    res.status(200).json({ signature: signUploadParams(req.body?.paramsToSign) });
  } catch (err) {
    sendError(res, err, "Failed to sign the upload!");
  }
};
