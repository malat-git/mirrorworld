import express from "express";
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "../controllers/projectController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { validateObjectId } from "../middleware/validateObjectId.js";
import { projectSchema } from "../validators/projectValidators.js";

const router = express.Router();

router.use(protect);

router.get("/", getProjects);
router.get("/:id", validateObjectId, getProjectById);

router.post("/", authorizeRoles("organizer"), validate(projectSchema), createProject);
router.put(
  "/:id",
  authorizeRoles("organizer"),
  validateObjectId,
  validate(projectSchema),
  updateProject
);
router.delete("/:id", authorizeRoles("organizer"), validateObjectId, deleteProject);

export default router;