import express from "express";
import {
  signup,
  login,
  getMe,
  completeProfile,
  logout,
} from "../controllers/auth.controller.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public
router.post("/signup", signup);
router.post("/login", login);

// Protected Routes require a valid JWT 
router.get("/me", protect, getMe);
router.put("/complete-profile", protect, completeProfile);
router.post("/logout", protect, logout);

export default router;