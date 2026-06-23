import prisma from "../config/db.js";

// Get today's date at midnight UTC (for consistent date comparison)
const todayDate = () => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

// Student: mark/update attendance for a menu item — ONLY TODAY
export const markAttendance = async (req, res) => {
  try {
    const { menu_id, will_attend } = req.body;
    if (menu_id === undefined || will_attend === undefined)
      return res.status(400).json({ success: false, message: "menu_id and will_attend required" });

    const today = todayDate();

    const record = await prisma.mealAttendance.upsert({
      where: { user_id_menu_id_date: { user_id: req.user.id, menu_id: Number(menu_id), date: today } },
      update: { will_attend: Boolean(will_attend) },
      create: { user_id: req.user.id, menu_id: Number(menu_id), date: today, will_attend: Boolean(will_attend) },
    });
    return res.json({ success: true, attendance: record });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// Student: get MY attendance for today only
export const getMyAttendance = async (req, res) => {
  try {
    const today = todayDate();
    const records = await prisma.mealAttendance.findMany({
      where: { user_id: req.user.id, date: today },
      select: { menu_id: true, will_attend: true },
    });
    const map = {};
    records.forEach(r => { map[r.menu_id] = r.will_attend; });
    return res.json({ success: true, attendance: map });
  } catch (e) {
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// Secretary: today's headcount for their hostel
export const getTodayHeadcount = async (req, res) => {
  try {
    let hostelId;
    const queryDate = req.query.date ? new Date(req.query.date) : todayDate();
    queryDate.setUTCHours(0, 0, 0, 0);

    if (req.params.hostelId) {
      hostelId = Number(req.params.hostelId);
    } else {
      const user = await prisma.user.findUnique({ where: { id: req.user.id } });
      hostelId = user?.hostel_id;
    }
    if (!hostelId) return res.json({ success: true, headcount: [], day: null });

    const DAYS = ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'];
    const dayKey = DAYS[queryDate.getDay()];

    const menus = await prisma.menu.findMany({
      where: { hostel_id: hostelId, day: dayKey },
      include: {
        attendances: {
          where: { date: queryDate },
          select: { will_attend: true, user_id: true },
        },
      },
    });

    const hostel = await prisma.hostel.findUnique({
      where: { id: hostelId },
      include: { _count: { select: { users: true } } },
    });

    // Aggregate by meal_type, count unique users
    const uniqueMealMap = {};
    menus.forEach(m => {
      if (!uniqueMealMap[m.meal_type]) {
        uniqueMealMap[m.meal_type] = {
          meal_type: m.meal_type, dishes: [],
          attending_users: new Set(), skipping_users: new Set(),
        };
      }
      uniqueMealMap[m.meal_type].dishes.push(m.dish_name);
      m.attendances.forEach(a => {
        if (a.will_attend) uniqueMealMap[m.meal_type].attending_users.add(a.user_id);
        else uniqueMealMap[m.meal_type].skipping_users.add(a.user_id);
      });
    });

    const headcount = Object.values(uniqueMealMap).map(m => ({
      meal_type: m.meal_type,
      dishes: [...new Set(m.dishes)],
      attending: m.attending_users.size,
      skipping: m.skipping_users.size,
      not_responded: (hostel?._count?.users || 0) - m.attending_users.size - m.skipping_users.size,
      total_students: hostel?._count?.users || 0,
    }));

    return res.json({
      success: true,
      day: dayKey,
      date: queryDate.toISOString().split('T')[0],
      hostel_capacity: hostel?.capacity || 0,
      student_count: hostel?._count?.users || 0,
      headcount,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// Secretary/Admin: full stats — supports ?from=YYYY-MM-DD&to=YYYY-MM-DD for history
export const getHostelAttendanceStats = async (req, res) => {
  try {
    let hostelId;
    if (req.params.hostelId) {
      hostelId = Number(req.params.hostelId);
    } else {
      const user = await prisma.user.findUnique({ where: { id: req.user.id } });
      hostelId = user?.hostel_id;
    }
    if (!hostelId) return res.json({ success: true, stats: [], hostel_capacity: 0, student_count: 0 });

    // Optional date range filter
    const fromDate = req.query.from ? new Date(req.query.from) : (() => { const d = new Date(); d.setDate(d.getDate() - 6); d.setUTCHours(0,0,0,0); return d; })();
    const toDate   = req.query.to   ? new Date(req.query.to)   : (() => { const d = new Date(); d.setUTCHours(0,0,0,0); return d; })();

    const menus = await prisma.menu.findMany({
      where: { hostel_id: hostelId },
      include: {
        attendances: {
          where: { date: { gte: fromDate, lte: toDate } },
          select: { will_attend: true, date: true, user_id: true },
        },
      },
    });

    // Group by date + meal_type
    const grouped = {};
    menus.forEach(m => {
      m.attendances.forEach(a => {
        const dateStr = a.date.toISOString().split('T')[0];
        const key = `${dateStr}__${m.meal_type}`;
        if (!grouped[key]) {
          grouped[key] = { date: dateStr, meal_type: m.meal_type, attending: new Set(), skipping: new Set() };
        }
        if (a.will_attend) grouped[key].attending.add(a.user_id);
        else grouped[key].skipping.add(a.user_id);
      });
    });

    const hostel = await prisma.hostel.findUnique({
      where: { id: hostelId },
      include: { _count: { select: { users: true } } },
    });

    const stats = Object.values(grouped).map(g => ({
      date: g.date,
      meal_type: g.meal_type,
      attending: g.attending.size,
      skipping:  g.skipping.size,
      total_responses: g.attending.size + g.skipping.size,
      attendance_pct: g.attending.size + g.skipping.size > 0
        ? Math.round(g.attending.size / (g.attending.size + g.skipping.size) * 100)
        : null,
    })).sort((a, b) => a.date.localeCompare(b.date) || a.meal_type.localeCompare(b.meal_type));

    return res.json({
      success: true,
      hostel_capacity: hostel?.capacity || 0,
      student_count: hostel?._count?.users || 0,
      stats,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
