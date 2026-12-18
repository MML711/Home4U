import express from "express";
import {
  savePost,
  updateUser,
  profilePosts,
  getNotificationNumber,
} from "../controllers/user.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";
import { passwordChangeLimit } from "../middleware/rateLimits.js";

const router = express.Router();

router.put("/:id", verifyToken, passwordChangeLimit, updateUser);
router.post("/save", verifyToken, savePost);
router.get("/profilePosts", verifyToken, profilePosts);
router.get("/notification", verifyToken, getNotificationNumber);

export default router;
