import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import prisma from "./config/db.js";

import authRoutes            from "./routes/auth.routes.js";
import userRoutes            from "./routes/user.routes.js";
import hostelRoutes          from "./routes/hostel.routes.js";
import menuRoutes            from "./routes/menu.routes.js";
import announcementRoutes    from "./routes/announcement.routes.js";
import specialDinnerRoutes   from "./routes/specialDinner.routes.js";
import feedbackRoutes        from "./routes/feedback.routes.js";
import ratingRoutes          from "./routes/ratings.routes.js";
import notificationRoutes    from "./routes/notification.routes.js";
import emergencyContactRoutes from "./routes/emergencyContact.routes.js";
import attendanceRoutes      from "./routes/attendance.routes.js";
import complaintRoutes       from "./routes/complaint.routes.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000", "http://localhost:5000"],
  credentials: true,
}));
app.use(express.json());

app.get("/", (req, res) => res.json({ success: true, message: "Mess Management API Running ✅" }));

app.use("/api/auth",               authRoutes);
app.use("/api/users",              userRoutes);
app.use("/api/hostels",            hostelRoutes);
app.use("/api/menus",              menuRoutes);
app.use("/api/announcements",      announcementRoutes);
app.use("/api/special-dinners",    specialDinnerRoutes);
app.use("/api/feedbacks",          feedbackRoutes);
app.use("/api/ratings",            ratingRoutes);
app.use("/api/notification",       notificationRoutes);   // keep original name for compat
app.use("/api/emergency-contacts", emergencyContactRoutes);
app.use("/api/attendance",         attendanceRoutes);
app.use("/api/complaints",         complaintRoutes);

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await prisma.$connect();
    console.log("✅ Database Connected");
    app.listen(PORT, () => console.log(`🚀 Server on port ${PORT}`));
  } catch (error) {
    console.error("❌ DB Connection Failed", error);
    process.exit(1);
  }
}

startServer();
