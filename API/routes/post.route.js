import express from "express";
import { verifyToken } from "../middleware/verifyToken.js"
import { addPost, deletePost, getPost, getPosts, getSummary, updatePost } from "../controllers/post.controller.js";

const router = express.Router();

router.get("/", getPosts);
router.get("/summary", getSummary); // before "/:id", which would take "summary" as an id
router.get("/:id", getPost);
router.post("/", verifyToken, addPost);
router.put("/:id", verifyToken, updatePost);
router.delete("/:id", verifyToken, deletePost);

export default router;