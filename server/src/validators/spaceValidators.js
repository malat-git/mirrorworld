import { z } from "zod";
import { OBJECT_KINDS } from "../config/objectKinds.js";

export const MAX_PEOPLE_PER_SQM = 4;

export const spaceSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Name must be at least 3 characters")
      .max(80, "Name is too long"),
    lengthM: z.number().min(5, "Length must be at least 5 m").max(200, "Length cannot exceed 200 m"),
    widthM: z.number().min(5, "Width must be at least 5 m").max(200, "Width cannot exceed 200 m"),
    capacity: z
      .number()
      .int("Capacity must be a whole number")
      .min(1, "Capacity must be at least 1")
      .max(50000, "Capacity is too large"),
    entrances: z.number().int().min(1, "At least 1 entrance").max(10, "Maximum 10 entrances"),
    exits: z.number().int().min(1, "At least 1 exit").max(10, "Maximum 10 exits"),
  })
  .refine((d) => d.capacity <= d.lengthM * d.widthM * MAX_PEOPLE_PER_SQM, {
    message: `Capacity is too high for this area (maximum ${MAX_PEOPLE_PER_SQM} people per m²)`,
    path: ["capacity"],
  });

const layoutObjectSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/, "Invalid object id"),
  kind: z.enum(OBJECT_KINDS),
  x: z.number().min(0).max(200),
  y: z.number().min(0).max(200),
  w: z.number().min(0.3, "Object is too small").max(200),
  h: z.number().min(0.3, "Object is too small").max(200),
});

export const layoutSchema = z
  .object({
    objects: z.array(layoutObjectSchema).max(300, "Too many objects (maximum 300)"),
  })
  .refine((d) => new Set(d.objects.map((o) => o.id)).size === d.objects.length, {
    message: "Duplicate object ids",
    path: ["objects"],
  });