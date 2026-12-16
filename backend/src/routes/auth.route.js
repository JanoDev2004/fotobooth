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

const router = express.Router();

router.post("/signup", verifyTurnstile, signup);
router.post("/login", verifyTurnstile, login);
router.post("/logout", logout);
router.post("/refresh-token", refreshToken);
router.get("/profile", protectRoute, requireAdmin, getProfile);

export default router;
