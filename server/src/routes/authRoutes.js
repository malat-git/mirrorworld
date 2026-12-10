import express from "express";
import { register, login, logout, getMe } from "../controllers/authController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { authLimiter } from "../middleware/rateLimiter.js";
import { registerSchema, loginSchema } from "../validators/authValidators.js";

const router = express.Router();

router.post("/register", authLimiter, validate(registerSchema), register);
router.post("/login", authLimiter, validate(loginSchema), login);
router.post("/logout", logout);
router.get("/me", protect, getMe);

// Temporary route to test role-based access
router.get("/organizer-check", protect, authorizeRoles("organizer"), (req, res) => {
  res.json({ message: "Organizer access granted" });
});

export default router;