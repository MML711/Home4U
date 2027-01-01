import express from "express";
import { getSamplePhotos, getUploadConfig, signUpload } from "../controllers/upload.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";
import { uploadLimit } from "../middleware/rateLimits.js";

const router = express.Router();

router.get("/config", verifyToken, getUploadConfig);
router.get("/samples", verifyToken, getSamplePhotos);
router.post("/signature", verifyToken, uploadLimit, signUpload);

export default router;
