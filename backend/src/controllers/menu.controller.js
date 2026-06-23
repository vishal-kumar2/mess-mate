import prisma from "../config/db.js";

const VALID_DAYS  = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];
const VALID_MEALS = ['BREAKFAST','LUNCH','SNACKS','DINNER'];

export const createMenu = async (req, res) => {
  try {
    const { day, meal_type, dish_name } = req.body;
    if (!day || !meal_type || !dish_name)
      return res.status(400).json({ success: false, message: "All fields are required" });
    if (!VALID_DAYS.includes(day))
      return res.status(400).json({ success: false, message: "Invalid day" });
    if (!VALID_MEALS.includes(meal_type))
      return res.status(400).json({ success: false, message: "Invalid meal type" });

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user?.hostel_id)
      return res.status(400).json({ success: false, message: "Hostel not assigned to user" });

    // ✅ Prevent duplicate meal_type for same day in this hostel
    const existing = await prisma.menu.findFirst({
      where: { hostel_id: user.hostel_id, day, meal_type },
    });
    if (existing)
      return res.status(400).json({
        success: false,
        message: `${meal_type} for ${day} already exists. Update or delete the existing one first.`,
      });

    // ✅ Check total meal slots for this day (max 4)
    const dayCount = await prisma.menu.count({
      where: { hostel_id: user.hostel_id, day },
    });
    if (dayCount >= 4)
      return res.status(400).json({
        success: false,
        message: `${day} already has all 4 meal slots filled. Delete one to add a different meal.`,
      });

    const menu = await prisma.menu.create({
      data: { hostel_id: user.hostel_id, day, meal_type, dish_name, created_by: req.user.id },
    });
    return res.status(201).json({ success: true, message: "Menu item added", menu });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const getAllMenus = async (req, res) => {
  try {
    const menus = await prisma.menu.findMany({ orderBy: { created_at: "desc" } });
    return res.json({ success: true, count: menus.length, menus });
  } catch (e) {
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const getMenuById = async (req, res) => {
  try {
    const menu = await prisma.menu.findUnique({ where: { id: Number(req.params.id) } });
    if (!menu) return res.status(404).json({ success: false, message: "Menu not found" });
    return res.json({ success: true, menu });
  } catch (e) {
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const getMyHostelMenus = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    const menus = await prisma.menu.findMany({
      where: { hostel_id: user?.hostel_id || 0 },
      orderBy: { day: "asc" },
    });
    return res.json({ success: true, menus });
  } catch (e) {
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// Also return what meal_types are already taken for a given day
export const getDayMenuStatus = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user?.hostel_id) return res.json({ success: true, taken: {} });

    const menus = await prisma.menu.findMany({
      where: { hostel_id: user.hostel_id },
      select: { day: true, meal_type: true, id: true, dish_name: true },
    });

    // Build map: { MONDAY: { BREAKFAST: { id, dish_name }, ... }, ... }
    const taken = {};
    menus.forEach(m => {
      if (!taken[m.day]) taken[m.day] = {};
      taken[m.day][m.meal_type] = { id: m.id, dish_name: m.dish_name };
    });
    return res.json({ success: true, taken });
  } catch (e) {
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const updateMenu = async (req, res) => {
  try {
    const { id } = req.params;
    const menu = await prisma.menu.findUnique({ where: { id: Number(id) } });
    if (!menu) return res.status(404).json({ success: false, message: "Menu not found" });
    const updated = await prisma.menu.update({
      where: { id: Number(id) },
      data: { day: req.body.day, meal_type: req.body.meal_type, dish_name: req.body.dish_name },
    });
    return res.json({ success: true, message: "Updated", updatedMenu: updated });
  } catch (e) {
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const deleteMenu = async (req, res) => {
  try {
    const menu = await prisma.menu.findUnique({ where: { id: Number(req.params.id) } });
    if (!menu) return res.status(404).json({ success: false, message: "Menu not found" });
    await prisma.menu.delete({ where: { id: Number(req.params.id) } });
    return res.json({ success: true, message: "Deleted" });
  } catch (e) {
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
