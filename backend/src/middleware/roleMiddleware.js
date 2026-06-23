export const isAdmin = (req, res, next) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({
      success: false,
      message: "Admin access required",
    });
  }

  next();
};


export const isSecretary = (req, res, next) => {
  if (
    req.user.role !== "SECRETARY"
  ) {
    return res.status(403).json({
      success: false,
      message: "Secretary access required",
    });
  }

  next();
};