import express from "express";
import {
  signup,
  login,
  logout,
  refreshToken,
  getProfile,
} from "../controllers/auth.controller.js";
import { protectRoute, requireAdmin } from "../middleware/auth.middleware.js";
import { verifyTurnstile } from "../middleware/turnstile.middleware.js";
import { hourlySubmissionLimiter } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

router.post("/signup", hourlySubmissionLimiter, verifyTurnstile, signup);
router.post("/login", hourlySubmissionLimiter, verifyTurnstile, login);
router.post("/logout", logout);
router.post("/refresh-token", refreshToken);
router.get("/profile", protectRoute, requireAdmin, getProfile);

export default router;
