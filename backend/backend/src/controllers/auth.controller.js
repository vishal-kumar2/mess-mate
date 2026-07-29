import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../config/db.js";

const COLLEGE_DOMAIN = "@bitmesra.ac.in";

function isCollegeEmail(email) {
  const normalized = email.trim().toLowerCase();
  return normalized.endsWith(COLLEGE_DOMAIN) && normalized.length > COLLEGE_DOMAIN.length;
}

function signToken(user) {
  return jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export const signup = async (req, res) => {
  try {
    const { name, email, password, hostel_id } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Name, email and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!isCollegeEmail(normalizedEmail)) {
      return res.status(403).json({ success: false, message: "Only @bitmesra.ac.in email IDs are allowed" });
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
    }

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ success: false, message: "Account already exists" });
    }

    let validHostelId = null;
    if (hostel_id) {
      const hostel = await prisma.hostel.findUnique({ where: { id: Number(hostel_id) } });
      if (!hostel) return res.status(404).json({ success: false, message: "Invalid hostel selected" });
      validHostelId = Number(hostel_id);
    }

    const password_hash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        password_hash,
        hostel_id: validHostelId,
        role: "STUDENT",
      },
      select: { id: true, name: true, email: true, role: true, hostel_id: true, created_at: true },
    });

    const token = signToken(user);

    return res.status(201).json({ success: true, token, user });
  } catch (error) {
    console.error("Signup Error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = signToken(user);

    return res.status(200).json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, hostel_id: user.hostel_id },
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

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