import prisma from "../config/db.js";

export const createFeedback = async (req, res) => {
  try {
    const { menu_id, comment } = req.body;

    if (!menu_id || !comment) {
      return res.status(400).json({
        success: false,
        message: "menu_id and comment are required",
      });
    }

    const feedback = await prisma.feedback.create({
      data: {
        user_id: req.user.id,
        menu_id,
        comment,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
      feedback,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


export const getMenuFeedback = async (req, res) => {
  try {
    const { menuId } = req.params;

    const feedbacks = await prisma.feedback.findMany({
      where: {
        menu_id: Number(menuId),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        created_at: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      feedbacks,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};



export const deleteFeedback = async (req, res) => {
  try {
    const { id } = req.params;

    const feedback = await prisma.feedback.findUnique({
      where: {
        id: Number(id),
      },
    });

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found",
      });
    }

    if (feedback.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized",
      });
    }

    await prisma.feedback.delete({
      where: {
        id: Number(id),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Feedback deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};