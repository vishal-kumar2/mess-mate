import prisma from "../config/db.js";

export const createRating = async (req, res) => {
  try {
    const { menu_id, rating } = req.body;

    if (!menu_id || !rating) {
      return res.status(400).json({
        success: false,
        message: "menu_id and rating are required",
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    const existingRating = await prisma.rating.findFirst({
      where: {
        user_id: req.user.id,
        menu_id,
      },
    });

    if (existingRating) {
      return res.status(400).json({
        success: false,
        message: "You have already rated this meal",
      });
    }

    const newRating = await prisma.rating.create({
      data: {
        user_id: req.user.id,
        menu_id,
        rating,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Rating submitted successfully",
      rating: newRating,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


export const getMenuRatings = async (req, res) => {
  try {
    const { menuId } = req.params;

    const ratings = await prisma.rating.findMany({
      where: {
        menu_id: Number(menuId),
      },
    });

    const averageRating =
      ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.rating, 0) /
          ratings.length
        : 0;

    return res.status(200).json({
      success: true,
      totalRatings: ratings.length,
      averageRating,
      ratings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


export const updateRating = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating } = req.body;

    const existingRating = await prisma.rating.findUnique({
      where: {
        id: Number(id),
      },
    });

    if (!existingRating) {
      return res.status(404).json({
        success: false,
        message: "Rating not found",
      });
    }

    if (existingRating.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const updatedRating = await prisma.rating.update({
      where: {
        id: Number(id),
      },
      data: {
        rating,
      },
    });

    return res.status(200).json({
      success: true,
      updatedRating,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};