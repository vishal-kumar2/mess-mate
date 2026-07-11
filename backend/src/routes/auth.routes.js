import express from "express";
import { getMe, completeProfile, logout } from "../controllers/auth.controller.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All of these require a valid Supabase access token (Authorization: Bearer <token>).
// Registration, login, email verification, and Google sign-in are handled
// entirely by supabase-js on the frontend — there's nothing to do here.
router.get("/me", protect, getMe);
router.put("/complete-profile", protect, completeProfile);
router.post("/logout", protect, logout);

export default router;
