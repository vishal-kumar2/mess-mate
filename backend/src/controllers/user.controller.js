import prisma from "../config/db.js";

//===================GET PROFILE INFO======================
export const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        hostel_id: true,
        created_at: true,
        hostel: { select: { id: true, name: true, capacity: true } },
      },
    });


    return res.status(200).json({
       success: true, 
       user 
    });

  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};


//======================UPDATE USER HOSTEL===========================
export const updateHostel = async (req, res) => {
  try {
    const { hostel_id } = req.body;

    if (!hostel_id) {
      return res.status(400).json({
        success: false,
        message: "hostel_id is required",
      });
    }

    const currentUser = await prisma.user.findUnique({
      where: {
        id: req.user.id,
      },
    });

    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Admins should never be assigned to hostels
    if (currentUser.role === "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Admins cannot change hostel",
      });
    }

    // Prevent selecting same hostel
    if (currentUser.hostel_id === Number(hostel_id)) {
      return res.status(400).json({
        success: false,
        message: "You are already assigned to this hostel",
      });
    }

    const hostel = await prisma.hostel.findUnique({
      where: {
        id: Number(hostel_id),
      },
    });

    if (!hostel) {
      return res.status(404).json({
        success: false,
        message: "Hostel not found",
      });
    }

    const updatedUser = await prisma.$transaction(async (tx) => {
      let updatedRole = currentUser.role;

      // If secretary changes hostel,
      // remove secretary status and make student
      if (currentUser.role === "SECRETARY") {
        await tx.hostelSecretary.updateMany({
          where: {
            user_id: currentUser.id,
            is_active: true,
          },
          data: {
            is_active: false,
          },
        });

        updatedRole = "STUDENT";
      }

      return await tx.user.update({
        where: {
          id: currentUser.id,
        },
        data: {
          hostel_id: Number(hostel_id),
          role: updatedRole,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          hostel_id: true,
          hostel: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });
    });

    return res.status(200).json({
      success: true,
      message: "Hostel updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update Hostel Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
// ==================UPDATE USER INFO ======================
export const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim())
      return res
        .status(400)
        .json({ success: false, message: "Name is required" });

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: { name: name.trim() },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        hostel_id: true,
        hostel: { select: { id: true, name: true } },
      },
    });

    return res
      .status(200)
      .json({
        success: true,
        message: "Profile updated successfully",
        user: updatedUser,
      });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};
