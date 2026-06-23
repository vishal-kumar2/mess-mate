import express from "express";
import { getContactsForHostel, createContact, updateContact, deleteContact } from "../controllers/emergencyContact.controller.js";
import { protect } from "../middleware/authMiddleware.js";
import { isAdmin } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/",               protect, getContactsForHostel);          // student: get own hostel contacts
router.get("/:hostelId",      protect, getContactsForHostel);          // admin: specific hostel
router.post("/",              protect, isAdmin, createContact);
router.patch("/:id",          protect, isAdmin, updateContact);
router.delete("/:id",         protect, isAdmin, deleteContact);

export default router;
