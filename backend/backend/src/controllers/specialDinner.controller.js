import prisma from "../config/db.js";

// Create Special Dinner
export const createSpecialDinner = async (req, res) => {
  try {
    const { title, description, event_date, menu_items } = req.body;

    if (!title || !event_date || !menu_items) {
      return res.status(400).json({
        success: false,
        message: "Title, event_date and menu_items are required",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: req.user.id,
      },
    });

    if (!user || !user.hostel_id) {
      return res.status(400).json({
        success: false,
        message: "Hostel not assigned",
      });
    }

    const specialDinner = await prisma.specialDinner.create({
      data: {
        hostel_id: user.hostel_id,
        title,
        description,
        event_date: new Date(event_date),
        menu_items,
        created_by: req.user.id,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Special dinner created successfully",
      specialDinner,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Get All Special Dinners Of User's Hostel
export const getAllSpecialDinners = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: req.user.id,
      },
    });

    const specialDinners = await prisma.specialDinner.findMany({
      where: {
        hostel_id: user.hostel_id,
      },
      orderBy: {
        event_date: "asc",
      },
    });

    return res.status(200).json({
      success: true,
      count: specialDinners.length,
      specialDinners,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Get Special Dinner By Id
export const getSpecialDinnerById = async (req, res) => {
  try {
    const { id } = req.params;

    const specialDinner = await prisma.specialDinner.findUnique({
      where: {
        id: Number(id),
      },
    });

    if (!specialDinner) {
      return res.status(404).json({
        success: false,
        message: "Special dinner not found",
      });
    }

    return res.status(200).json({
      success: true,
      specialDinner,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Update Special Dinner
export const updateSpecialDinner = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, event_date, menu_items } = req.body;

    const specialDinner = await prisma.specialDinner.findUnique({
      where: {
        id: Number(id),
      },
    });

    if (!specialDinner) {
      return res.status(404).json({
        success: false,
        message: "Special dinner not found",
      });
    }

    const updatedSpecialDinner = await prisma.specialDinner.update({
      where: {
        id: Number(id),
      },
      data: {
        title,
        description,
        event_date: event_date
          ? new Date(event_date)
          : undefined,
        menu_items,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Special dinner updated successfully",
      updatedSpecialDinner,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Delete Special Dinner
export const deleteSpecialDinner = async (req, res) => {
  try {
    const { id } = req.params;

    const specialDinner = await prisma.specialDinner.findUnique({
      where: {
        id: Number(id),
      },
    });

    if (!specialDinner) {
      return res.status(404).json({
        success: false,
        message: "Special dinner not found",
      });
    }

    await prisma.specialDinner.delete({
      where: {
        id: Number(id),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Special dinner deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};