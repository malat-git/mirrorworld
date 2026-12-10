import express from "express";
import {
  createSpace,
  getSpacesByProject,
  getSpace,
  updateSpace,
  saveLayout,
  deleteSpace,
} from "../controllers/spaceController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { validateIds } from "../middleware/validateIds.js";
import { spaceSchema, layoutSchema } from "../validators/spaceValidators.js";

const router = express.Router();

router.get("/projects/:projectId/spaces", protect, validateIds("projectId"), getSpacesByProject);
router.post(
  "/projects/:projectId/spaces",
  protect,
  authorizeRoles("organizer"),
  validateIds("projectId"),
  validate(spaceSchema),
  createSpace
);

router.get("/spaces/:id", protect, validateIds("id"), getSpace);
router.put(
  "/spaces/:id",
  protect,
  authorizeRoles("organizer"),
  validateIds("id"),
  validate(spaceSchema),
  updateSpace
);
router.put(
  "/spaces/:id/layout",
  protect,
  authorizeRoles("organizer"),
  validateIds("id"),
  validate(layoutSchema),
  saveLayout
);
router.delete(
  "/spaces/:id",
  protect,
  authorizeRoles("organizer"),
  validateIds("id"),
  deleteSpace
);

export default router;