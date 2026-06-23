import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { isSecretary } from "../middleware/roleMiddleware.js";
import {
  createMenu,
  getAllMenus,
  getMenuById,
  getMyHostelMenus,
  getDayMenuStatus,
  updateMenu,
  deleteMenu,
} from "../controllers/menu.controller.js";

const router = express.Router();

router.post("/", protect, isSecretary, createMenu);
router.get("/", protect, getAllMenus);
router.get("/my-hostel", protect, getMyHostelMenus);
router.get("/day-status", protect, isSecretary, getDayMenuStatus); 
router.get("/:id", protect, getMenuById);
router.patch("/:id", protect, isSecretary, updateMenu);
router.delete("/:id", protect, isSecretary, deleteMenu);

export default router;
