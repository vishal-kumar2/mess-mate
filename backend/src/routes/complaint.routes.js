import express from "express";
import {
  createComplaint,
  getMyComplaints,
  getHostelComplaints,
  updateComplaintStatus,
  getComplaintStats,
  
} from "../controllers/complaint.controller.js";
import { protect } from "../middleware/authMiddleware.js";
import { isAdmin } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/", protect, createComplaint);
// router.get("/", protect, getAllComplaints);
router.get("/my", protect, getMyComplaints);
router.get("/hostel", protect, getHostelComplaints); // secretary's hostel
router.get("/hostel/:hostelId", protect, isAdmin, getHostelComplaints);
router.get("/stats/:hostelId", protect, isAdmin, getComplaintStats);
router.patch("/:id/status", protect, isAdmin, updateComplaintStatus);

export default router;
