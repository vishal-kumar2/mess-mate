import express from "express";
import { getNotifications } from "../controllers/notification.controller.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getNotifications);   // GET /api/notifications

export default router;
