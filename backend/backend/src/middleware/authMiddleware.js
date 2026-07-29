import jwt from "jsonwebtoken";
import prisma from "../config/db.js";

/**
 * Verifies our own JWT (issued at signup/login), then attaches
 * req.user with the INTERNAL Prisma user — same shape every other
 * controller already expects: { id, role, email }.
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const token = authHeader.split(" ")[1];

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ success: false, message: "Invalid or expired token" });
    }

    const user = await prisma.user.findUnique({ where: { id: payload.userId } });

    if (!user) {
      return res.status(401).json({ success: false, message: "User no longer exists" });
    }

    req.user = { id: user.id, role: user.role, email: user.email };
    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error);
    return res.status(401).json({ success: false, message: "Invalid Token" });
  }
};