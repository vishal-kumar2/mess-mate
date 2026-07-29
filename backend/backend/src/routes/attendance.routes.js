import express from "express";
import {
  markAttendance,
  getMyAttendance,
  getHostelAttendanceStats,
  getTodayHeadcount,
} from "../controllers/attendance.controller.js";
import { protect } from "../middleware/authMiddleware.js";
import { isAdmin } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Student
router.post("/", protect, markAttendance);
router.get("/my", protect, getMyAttendance);

// Secretary — their own hostel (no hostelId param needed, uses user.hostel_id)
router.get("/today", protect, getTodayHeadcount); // today's headcount
router.get("/stats", protect, getHostelAttendanceStats); // full week stats

// Admin — any hostel by ID
router.get("/today/:hostelId", protect, isAdmin, getTodayHeadcount);
router.get("/hostel/:hostelId", protect, isAdmin, getHostelAttendanceStats);

export default router;
