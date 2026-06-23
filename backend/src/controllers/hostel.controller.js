import prisma from "../config/db.js";

export const createHostel = async (req, res) => {
  try {
    const { name, capacity } = req.body;
    if (!name || !capacity)
      return res
        .status(400)
        .json({ success: false, message: "Name and capacity are required" });

    const existing = await prisma.hostel.findFirst({ where: { name } });
    if (existing)
      return res
        .status(400)
        .json({ success: false, message: "Hostel already exists" });

    const hostel = await prisma.hostel.create({ data: { name, capacity } });
    return res
      .status(201)
      .json({ success: true, message: "Hostel created successfully", hostel });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

export const getAllHostels = async (req, res) => {
  try {
    const hostels = await prisma.hostel.findMany({
      orderBy: { created_at: "desc" },
    });
    return res
      .status(200)
      .json({ success: true, count: hostels.length, hostels });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

export const getHostelById = async (req, res) => {
  try {
    const hostel = await prisma.hostel.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!hostel)
      return res
        .status(404)
        .json({ success: false, message: "Hostel not found" });
    return res.status(200).json({ success: true, hostel });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

export const updateHostel = async (req, res) => {
  try {
    const { id } = req.params;
    const hostel = await prisma.hostel.findUnique({
      where: { id: Number(id) },
    });
    if (!hostel)
      return res
        .status(404)
        .json({ success: false, message: "Hostel not found" });

    const updatedHostel = await prisma.hostel.update({
      where: { id: Number(id) },
      data: { name: req.body.name, capacity: req.body.capacity },
    });
    return res
      .status(200)
      .json({
        success: true,
        message: "Hostel updated successfully",
        updatedHostel,
      });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

export const deleteHostel = async (req, res) => {
  try {
    const hostel = await prisma.hostel.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!hostel)
      return res
        .status(404)
        .json({ success: false, message: "Hostel not found" });

    await prisma.hostel.delete({ where: { id: Number(req.params.id) } });
    return res
      .status(200)
      .json({ success: true, message: "Hostel deleted successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

// ✅ FIXED: assignSecretary now also updates user.hostel_id
export const assignSecretary = async (req, res) => {
  try {
    const { hostel_id, user_id } = req.body;
    if (!hostel_id || !user_id)
      return res
        .status(400)
        .json({
          success: false,
          message: "hostel_id and user_id are required",
        });

    // Deactivate previous secretary for this hostel
    await prisma.hostelSecretary.updateMany({
      where: { hostel_id, is_active: true },
      data: { is_active: false },
    });

    const secretary = await prisma.hostelSecretary.create({
      data: { hostel_id, user_id, is_active: true },
    });

    // ✅ Set role=SECRETARY AND hostel_id so menu creation works
    await prisma.user.update({
      where: { id: user_id },
      data: { role: "SECRETARY", hostel_id },
    });

    return res
      .status(201)
      .json({
        success: true,
        message: "Secretary assigned successfully",
        secretary,
      });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

export const getActiveSecretary = async (req, res) => {
  try {
    const secretary = await prisma.hostelSecretary.findFirst({
      where: { hostel_id: Number(req.params.hostelId), is_active: true },
      select: {
        id: true,
        user_id: true,
        hostel_id: true,
        is_active: true,
        created_at: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            hostel_id: true,
          },
        },
      },
    });

    if (!secretary)
      return res
        .status(404)
        .json({ success: false, message: "No active secretary found" });

    return res.status(200).json({ success: true, secretary });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};
