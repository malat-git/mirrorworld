import mongoose from "mongoose";

export const validateIds =
  (...names) =>
  (req, res, next) => {
    for (const name of names) {
      if (!mongoose.isValidObjectId(req.params[name])) {
        return res.status(400).json({ message: "Invalid id" });
      }
    }
    next();
  };