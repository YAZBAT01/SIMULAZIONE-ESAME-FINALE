import { Router } from "express";
import { requireAcademy, requireAuth } from "../middleware/auth.middleware.js";
import { Assignment } from "../models/Assignment.js";
import { Course } from "../models/Course.js";
import { User } from "../models/User.js";
import { AuthRequest } from "../types.js";
import {
  apiError,
  effectiveStatus,
  serializeAssignment,
} from "../utils/serializers.js";

export const assignmentsRouter = Router();

const populatedAssignments = () =>
  Assignment.find()
    .populate("courseId")
    .populate("employeeId")
    .sort({ dueDate: 1 });

assignmentsRouter.get("/", requireAuth, async (req: AuthRequest, res) => {
  let list = (await populatedAssignments())
    .map(serializeAssignment)
    .map((item) => ({ ...item, status: effectiveStatus(item) }));

  if (req.auth!.role === "EMPLOYEE") {
    list = list.filter((item) => item.employeeId === req.auth!.id);
  } else if (req.query.employeeId) {
    list = list.filter((item) => item.employeeId === req.query.employeeId);
  }

  if (req.query.status)
    list = list.filter((item) => item.status === req.query.status);
  if (req.query.category)
    list = list.filter((item) => item.course?.category === req.query.category);
  if (req.query.courseId)
    list = list.filter((item) => item.courseId === req.query.courseId);

  res.json(list);
});

assignmentsRouter.post("/", requireAuth, requireAcademy, async (req, res) => {
  try {
    const course = await Course.findById(req.body.courseId);
    const employee = await User.findOne({
      _id: req.body.employeeId,
      role: "EMPLOYEE",
    });
    if (!course || !course.active) {
      return res
        .status(400)
        .json({
          message:
            "Il corso selezionato non è attivo e non può essere assegnato.",
        });
    }
    if (!employee) {
      return res
        .status(400)
        .json({ message: "Il dipendente selezionato non è valido." });
    }

    const assignment = await Assignment.create({
      ...req.body,
      status: "ASSEGNATO",
      completedAt: undefined,
    });
    await assignment.populate(["courseId", "employeeId"]);
    return res.status(201).json(serializeAssignment(assignment));
  } catch (e) {
    return apiError(e, res);
  }
});

assignmentsRouter.put("/:id", requireAuth, requireAcademy, async (req, res) => {
  try {
    const existing = await Assignment.findById(req.params.id);
    if (!existing)
      return res.status(404).json({ message: "Assegnazione non trovata." });

    const dueDate = req.body.dueDate
      ? new Date(req.body.dueDate)
      : existing.dueDate;
    const completedAt = req.body.completedAt
      ? new Date(req.body.completedAt)
      : existing.completedAt;
    if (
      dueDate < existing.createdAt ||
      (completedAt && completedAt < existing.createdAt)
    ) {
      return res
        .status(400)
        .json({
          message: "Le date non possono precedere la data di assegnazione.",
        });
    }

    const assignment = await Assignment.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    ).populate(["courseId", "employeeId"]);
    return res.json(serializeAssignment(assignment!));
  } catch (e) {
    return apiError(e, res);
  }
});

assignmentsRouter.delete(
  "/:id",
  requireAuth,
  requireAcademy,
  async (req, res) => {
    const assignment = await Assignment.findByIdAndUpdate(
      req.params.id,
      { status: "ANNULLATO" },
      { new: true },
    ).populate(["courseId", "employeeId"]);
    return assignment
      ? res.json(serializeAssignment(assignment))
      : res.status(404).json({ message: "Assegnazione non trovata." });
  },
);

assignmentsRouter.post(
  "/:id/complete",
  requireAuth,
  async (req: AuthRequest, res) => {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment)
      return res.status(404).json({ message: "Assegnazione non trovata." });
    if (
      req.auth!.role === "EMPLOYEE" &&
      assignment.employeeId.toString() !== req.auth!.id
    ) {
      return res
        .status(403)
        .json({ message: "Puoi completare solo corsi assegnati a te." });
    }
    if (assignment.status === "ANNULLATO") {
      return res
        .status(400)
        .json({
          message: "Un’assegnazione annullata non può essere completata.",
        });
    }

    assignment.status = "COMPLETATO";
    assignment.completedAt = new Date();
    await assignment.save();
    await assignment.populate(["courseId", "employeeId"]);
    return res.json(serializeAssignment(assignment));
  },
);
