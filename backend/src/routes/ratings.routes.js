import express from "express";
import { createRating,updateRating,getMenuRatings } from "../controllers/ratings.controller.js";
import {protect} from "../middleware/authMiddleware.js"

const router = express.Router();

router.post("/", protect, createRating);
router.get("/menu/:menuId", protect, getMenuRatings);
router.patch("/:id", protect, updateRating);



export default router;