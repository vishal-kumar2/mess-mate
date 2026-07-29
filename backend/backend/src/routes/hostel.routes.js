import express from "express";
import {
  createHostel,
  getAllHostels,
  getHostelById,
  updateHostel,
  deleteHostel,
  assignSecretary,
  getActiveSecretary,
} from "../controllers/hostel.controller.js";

import { protect } from "../middleware/authMiddleware.js";
import { isAdmin } from "../middleware/roleMiddleware.js";


const router = express.Router();

router.post("/", protect, isAdmin, createHostel);

router.get("/",getAllHostels);
router.get("/:id", protect, getHostelById);

router.patch("/:id", protect, isAdmin, updateHostel);
router.delete("/:id", protect, isAdmin, deleteHostel);

router.post(
  "/assign-secretary",
  protect,
  isAdmin,
  assignSecretary
);

router.get(
  "/:hostelId/secretary",
  protect,
  getActiveSecretary
);
export default router;