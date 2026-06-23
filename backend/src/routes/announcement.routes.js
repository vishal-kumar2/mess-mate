import express from "express";

import { protect } from "../middleware/authMiddleware.js";
import {isSecretary } from "../middleware/roleMiddleware.js";

import { 
  createAnnouncement,
  getAllAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement
} from "../controllers/announcement.controller.js";

const router = express.Router();

router.post("/", protect, isSecretary, createAnnouncement);

router.get("/", protect, getAllAnnouncements);

router.get("/:id", protect, getAnnouncementById);

router.patch("/:id", protect, isSecretary, updateAnnouncement);

router.delete("/:id", protect, isSecretary, deleteAnnouncement);

export default router;