import { sendError } from "../lib/http.js";
import { signUploadParams, uploadConfig } from "../lib/cloudinary.js";

// GET /api/uploads/config: the Cloudinary account and preset for the widget.
export const getUploadConfig = (req, res) => {
  try {
    res.status(200).json(uploadConfig());
  } catch (err) {
    sendError(res, err, "Failed to get the upload settings!");
  }
};

// POST /api/uploads/signature { paramsToSign }: a signature for one upload.
export const signUpload = (req, res) => {
  try {
    res.status(200).json({ signature: signUploadParams(req.body?.paramsToSign) });
  } catch (err) {
    sendError(res, err, "Failed to sign the upload!");
  }
};
