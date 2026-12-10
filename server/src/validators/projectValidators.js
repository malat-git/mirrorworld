import { z } from "zod";

export const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Project name must be at least 3 characters")
    .max(80, "Project name is too long"),
  description: z.string().trim().max(500, "Description is too long").default(""),
});