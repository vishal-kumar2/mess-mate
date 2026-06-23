import express from "express";
import { getProfile, updateHostel, updateProfile } from "../controllers/user.controller.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/profile", protect, getProfile);
router.patch("/hostel", protect, updateHostel);
router.patch("/profile", protect, updateProfile);   

export default router;
