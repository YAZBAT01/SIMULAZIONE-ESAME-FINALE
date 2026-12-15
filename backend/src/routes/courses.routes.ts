import { Router } from "express";
import { requireAcademy, requireAuth } from "../middleware/auth.middleware.js";
import { Assignment } from "../models/Assignment.js";
import { Course } from "../models/Course.js";
import { apiError, toId } from "../utils/serializers.js";

export const coursesRouter = Router();

coursesRouter.get("/", requireAuth, async (_req, res) => {
  const courses = await Course.find().sort({ title: 1 });
  res.json(courses.map(toId));
});

coursesRouter.post("/", requireAuth, requireAcademy, async (req, res) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json(toId(course));
  } catch (e) {
    apiError(e, res);
  }
});

coursesRouter.put("/:id", requireAuth, requireAcademy, async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    return course
      ? res.json(toId(course))
      : res.status(404).json({ message: "Corso non trovato." });
  } catch (e) {
    return apiError(e, res);
  }
});

coursesRouter.delete("/:id", requireAuth, requireAcademy, async (req, res) => {
  if (await Assignment.exists({ courseId: req.params.id })) {
    return res
      .status(409)
      .json({
        message:
          "Il corso ha assegnazioni collegate e non può essere eliminato.",
      });
  }
  await Course.findByIdAndDelete(req.params.id);
  return res.status(204).send();
});
