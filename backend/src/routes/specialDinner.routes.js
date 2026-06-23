import express from "express";
import {
  createSpecialDinner,
  getAllSpecialDinners,
  getSpecialDinnerById,
  updateSpecialDinner,
  deleteSpecialDinner,
} from "../controllers/specialDinner.controller.js";

import { protect } from "../middleware/authMiddleware.js";
import { isSecretary } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/", protect, isSecretary, createSpecialDinner);

router.get("/", protect, getAllSpecialDinners);

router.get("/:id", protect, getSpecialDinnerById);

router.patch("/:id", protect, isSecretary, updateSpecialDinner);

router.delete("/:id", protect, isSecretary, deleteSpecialDinner);

export default router;