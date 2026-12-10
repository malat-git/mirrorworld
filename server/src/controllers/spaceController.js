import Project from "../models/Project.js";
import VirtualSpace from "../models/VirtualSpace.js";
import { checkLayoutFits } from "../utils/layout.js";

export const createSpace = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      _id: req.params.projectId,
      owner: req.user._id,
    });
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const space = await VirtualSpace.create({
      ...req.body,
      project: project._id,
      owner: req.user._id,
    });
    res.status(201).json({ space });
  } catch (err) {
    next(err);
  }
};

export const getSpacesByProject = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      _id: req.params.projectId,
      owner: req.user._id,
    });
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const spaces = await VirtualSpace.find({
      project: project._id,
      owner: req.user._id,
    }).sort({ createdAt: -1 });
    res.json({ spaces });
  } catch (err) {
    next(err);
  }
};

export const getSpace = async (req, res, next) => {
  try {
    const space = await VirtualSpace.findOne({
      _id: req.params.id,
      owner: req.user._id,
    }).populate("project", "name");
    if (!space) {
      return res.status(404).json({ message: "Virtual world not found" });
    }
    res.json({ space });
  } catch (err) {
    next(err);
  }
};

export const updateSpace = async (req, res, next) => {
  try {
    const space = await VirtualSpace.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });
    if (!space) {
      return res.status(404).json({ message: "Virtual world not found" });
    }

    // New dimensions must still contain every object already placed
    const problem = checkLayoutFits(space.objects, req.body);
    if (problem) {
      return res.status(400).json({
        message: `Cannot apply these settings: ${problem}. Move or delete those objects first.`,
      });
    }

    space.set(req.body);
    await space.save();
    await space.populate("project", "name");
    res.json({ space });
  } catch (err) {
    next(err);
  }
};

export const saveLayout = async (req, res, next) => {
  try {
    const space = await VirtualSpace.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });
    if (!space) {
      return res.status(404).json({ message: "Virtual world not found" });
    }

    const problem = checkLayoutFits(req.body.objects, space);
    if (problem) {
      return res.status(400).json({ message: problem });
    }

    space.objects = req.body.objects;
    await space.save();
    await space.populate("project", "name");
    res.json({ space });
  } catch (err) {
    next(err);
  }
};

export const deleteSpace = async (req, res, next) => {
  try {
    const space = await VirtualSpace.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });
    if (!space) {
      return res.status(404).json({ message: "Virtual world not found" });
    }
    res.json({ message: "Virtual world deleted" });
  } catch (err) {
    next(err);
  }
};