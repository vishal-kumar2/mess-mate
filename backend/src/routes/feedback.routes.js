import express from "express";
import { createFeedback,getMenuFeedback,deleteFeedback } from "../controllers/feedback.controller.js";
import { protect } from "../middleware/authMiddleware.js";

const router=express.Router()

router.post("/", protect, createFeedback);
router.get("/menu/:menuId", protect, getMenuFeedback);
router.delete("/:id", protect, deleteFeedback);

export default router