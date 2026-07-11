import prisma from "../config/db.js";


export const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, role: true, hostel_id: true, created_at: true },
    });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Get Me Error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};


export const completeProfile = async (req, res) => {
  try {
    const { name, hostel_id } = req.body;

    if (hostel_id) {
      const hostel = await prisma.hostel.findUnique({ where: { id: Number(hostel_id) } });
      if (!hostel) return res.status(404).json({ success: false, message: "Invalid hostel selected" });
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(name ? { name } : {}),
        ...(hostel_id ? { hostel_id: Number(hostel_id) } : {}),
      },
      select: { id: true, name: true, email: true, role: true, hostel_id: true },
    });

    return res.status(200).json({ success: true, message: "Profile updated", user });
  } catch (error) {
    console.error("Complete Profile Error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};


export const logout = async (req, res) => {
  return res.status(200).json({ success: true, message: "Logged out successfully" });
};
