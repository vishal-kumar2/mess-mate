import prisma from "../config/db.js";

export const getContactsForHostel = async (req, res) => {
  try {
    const hostelId = req.params.hostelId ? Number(req.params.hostelId) : null;
    // Students get contacts for their own hostel
    if (!hostelId) {
      const user = await prisma.user.findUnique({ where: { id: req.user.id } });
      if (!user?.hostel_id) return res.json({ success: true, contacts: [] });
      const contacts = await prisma.emergencyContact.findMany({
        where: { hostel_id: user.hostel_id },
        orderBy: { role: "asc" },
      });
      return res.json({ success: true, contacts });
    }
    const contacts = await prisma.emergencyContact.findMany({
      where: { hostel_id: hostelId },
      orderBy: { role: "asc" },
    });
    return res.json({ success: true, contacts });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const createContact = async (req, res) => {
  try {
    const { hostel_id, name, phone, role } = req.body;
    if (!hostel_id || !name || !phone || !role)
      return res.status(400).json({ success: false, message: "All fields required" });

    const contact = await prisma.emergencyContact.create({
      data: { hostel_id: Number(hostel_id), name, phone, role, created_by: req.user.id },
    });
    return res.status(201).json({ success: true, contact });
  } catch (e) {
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const updateContact = async (req, res) => {
  try {
    const contact = await prisma.emergencyContact.findUnique({ where: { id: Number(req.params.id) } });
    if (!contact) return res.status(404).json({ success: false, message: "Contact not found" });
    const updated = await prisma.emergencyContact.update({
      where: { id: Number(req.params.id) },
      data: { name: req.body.name, phone: req.body.phone, role: req.body.role },
    });
    return res.json({ success: true, contact: updated });
  } catch (e) {
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const deleteContact = async (req, res) => {
  try {
    await prisma.emergencyContact.delete({ where: { id: Number(req.params.id) } });
    return res.json({ success: true, message: "Deleted" });
  } catch (e) {
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
