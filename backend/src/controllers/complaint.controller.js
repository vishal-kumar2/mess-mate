import prisma from "../config/db.js";

const VALID_STATUS = ["PENDING","IN_PROGRESS","RESOLVED"];
const VALID_CAT    = ["FOOD","HYGIENE","MAINTENANCE","STAFF","OTHER"];

export const createComplaint = async (req, res) => {
  try {
    const { title, description, category } = req.body;
    if (!title || !description)
      return res.status(400).json({ success: false, message: "Title and description required" });
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user?.hostel_id)
      return res.status(400).json({ success: false, message: "You must be assigned to a hostel first" });
    const complaint = await prisma.complaint.create({
      data: { user_id: req.user.id, hostel_id: user.hostel_id, title: title.trim(), description: description.trim(), category: VALID_CAT.includes(category) ? category : "OTHER", status: "PENDING" },
      include: { user: { select: { id: true, name: true } } },
    });
    return res.status(201).json({ success: true, complaint });
  } catch (e) { return res.status(500).json({ success: false, message: "Internal Server Error" }); }
};

export const getMyComplaints = async (req, res) => {
  try {
    const complaints = await prisma.complaint.findMany({ where: { user_id: req.user.id }, orderBy: { created_at: "desc" } });
    return res.json({ success: true, complaints });
  } catch (e) { return res.status(500).json({ success: false, message: "Internal Server Error" }); }
};

// ✅ FIXED: Secretary always gets their own hostel only. Admin can pass hostelId param.
export const getHostelComplaints = async (req, res) => {
  try {
    const reqUser = await prisma.user.findUnique({ where: { id: req.user.id } });

    // Secretary: always own hostel only — cannot see other hostels
    let hostelId;
    if (reqUser.role === "SECRETARY") {
      hostelId = reqUser.hostel_id;
    } else {
      // Admin: can pass hostelId in param, else their own (shouldn't be needed)
      hostelId = req.params.hostelId ? Number(req.params.hostelId) : reqUser.hostel_id;
    }

    if (!hostelId) return res.json({ success: true, complaints: [] });

    const { status } = req.query;
    const where = { hostel_id: hostelId };
    if (status && VALID_STATUS.includes(status)) where.status = status;

    const complaints = await prisma.complaint.findMany({
      where,
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { created_at: "desc" },
    });
    return res.json({ success: true, hostel_id: hostelId, complaints });
  } catch (e) { return res.status(500).json({ success: false, message: "Internal Server Error" }); }
};

// ✅ FIXED: Check ownership before allowing resolution
export const updateComplaintStatus = async (req, res) => {
  try {
    const { status, admin_note } = req.body;
    if (!VALID_STATUS.includes(status))
      return res.status(400).json({ success: false, message: "Invalid status" });

    const reqUser = await prisma.user.findUnique({ where: { id: req.user.id } });
    const complaint = await prisma.complaint.findUnique({ where: { id: Number(req.params.id) } });
    if (!complaint) return res.status(404).json({ success: false, message: "Complaint not found" });

    // Secretary can only resolve complaints from their own hostel
    if (reqUser.role === "SECRETARY" && complaint.hostel_id !== reqUser.hostel_id)
      return res.status(403).json({ success: false, message: "You can only manage complaints for your hostel" });

    const data = { status, admin_note };
    if (status === "RESOLVED") data.resolved_at = new Date();

    const updated = await prisma.complaint.update({
      where: { id: Number(req.params.id) },
      data,
      include: { user: { select: { id: true, name: true } } },
    });
    return res.json({ success: true, complaint: updated });
  } catch (e) { return res.status(500).json({ success: false, message: "Internal Server Error" }); }
};

export const getComplaintStats = async (req, res) => {
  try {
    const hostelId = req.params.hostelId ? Number(req.params.hostelId) : null;
    const where = hostelId ? { hostel_id: hostelId } : {};
    const [total, pending, inProgress, resolved] = await Promise.all([
      prisma.complaint.count({ where }),
      prisma.complaint.count({ where: { ...where, status: "PENDING" } }),
      prisma.complaint.count({ where: { ...where, status: "IN_PROGRESS" } }),
      prisma.complaint.count({ where: { ...where, status: "RESOLVED" } }),
    ]);
    return res.json({ success: true, stats: { total, pending, inProgress, resolved } });
  } catch (e) { return res.status(500).json({ success: false, message: "Internal Server Error" }); }
};


