import mongoose from "mongoose";
import { OBJECT_KINDS } from "../config/objectKinds.js";

const layoutObjectSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    kind: { type: String, required: true, enum: OBJECT_KINDS },
    x: { type: Number, required: true, min: 0 },
    y: { type: Number, required: true, min: 0 },
    w: { type: Number, required: true, min: 0.3 },
    h: { type: Number, required: true, min: 0.3 },
  },
  { _id: false, id: false }
);

const virtualSpaceSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 3,
      maxlength: 80,
    },
    lengthM: { type: Number, required: true, min: 5, max: 200 },
    widthM: { type: Number, required: true, min: 5, max: 200 },
    capacity: { type: Number, required: true, min: 1, max: 50000 },
    entrances: { type: Number, required: true, min: 1, max: 10, default: 2 },
    exits: { type: Number, required: true, min: 1, max: 10, default: 2 },
    setupMethod: {
      type: String,
      enum: ["manual", "floorplan", "photo"],
      default: "manual",
    },
    objects: { type: [layoutObjectSchema], default: [] },
  },
  { timestamps: true }
);

const VirtualSpace = mongoose.model("VirtualSpace", virtualSpaceSchema);
export default VirtualSpace;