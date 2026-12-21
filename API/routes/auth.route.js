import express from "express";
import { login, logout, register } from "../controllers/auth.controller.js";
import { signInLimits } from "../middleware/rateLimits.js";

const router = express.Router();

router.post("/register", register)
router.post("/login", ...signInLimits, login)
router.post("/logout", logout)

export default router;