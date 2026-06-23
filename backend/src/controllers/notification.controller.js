import prisma from "../config/db.js";

// ✅ NEW: Unified notifications endpoint
// Returns recent announcements + special dinners for the user's hostel
export const getNotifications = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    const hostelId = user?.hostel_id;

    const [announcements, specialDinners] = await Promise.all([
      prisma.announcement.findMany({
        where: hostelId ? { hostel_id: hostelId } : {},
        orderBy: { created_at: "desc" },
        take: 10,
        select: { id: true, title: true, description: true, created_at: true, hostel_id: true },
      }),
      prisma.specialDinner.findMany({
        where: hostelId ? { hostel_id: hostelId } : {},
        orderBy: { created_at: "desc" },
        take: 5,
        select: { id: true, title: true, description: true, event_date: true, created_at: true },
      }),
    ]);

    const notifications = [
      ...announcements.map(a => ({
        id: `ann-${a.id}`,
        type: "announcement",
        title: a.title,
        body: a.description?.slice(0, 100) + (a.description?.length > 100 ? "..." : ""),
        created_at: a.created_at,
      })),
      ...specialDinners.map(s => ({
        id: `sd-${s.id}`,
        type: "special_dinner",
        title: `🎉 ${s.title}`,
        body: `Special dinner on ${new Date(s.event_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`,
        created_at: s.created_at,
      })),
    ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 12);

    return res.status(200).json({ success: true, count: notifications.length, notifications });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
