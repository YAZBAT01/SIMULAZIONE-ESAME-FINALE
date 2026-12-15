import { Router } from "express";
import { requireAcademy, requireAuth } from "../middleware/auth.middleware.js";
import { Assignment } from "../models/Assignment.js";
import { effectiveStatus, serializeAssignment } from "../utils/serializers.js";

export const reportsRouter = Router();

reportsRouter.get("/summary", requireAuth, requireAcademy, async (req, res) => {
  let all = (
    await Assignment.find()
      .populate("courseId")
      .populate("employeeId")
      .sort({ dueDate: 1 })
  )
    .map(serializeAssignment)
    .map((item) => ({ ...item, status: effectiveStatus(item) }));

  if (req.query.category)
    all = all.filter((item) => item.course.category === req.query.category);
  if (req.query.employeeId)
    all = all.filter((item) => item.employeeId === req.query.employeeId);
  if (req.query.month)
    all = all.filter((item) => item.assignedAt.slice(0, 7) === req.query.month);

  const valid = all.filter((item) => item.status !== "ANNULLATO");

  const byCategory = Object.entries(
    valid.reduce<Record<string, { total: number; completed: number }>>(
      (acc, item) => {
        const category = item.course.category;
        acc[category] ??= { total: 0, completed: 0 };
        acc[category].total++;
        if (item.status === "COMPLETATO") acc[category].completed++;
        return acc;
      },
      {},
    ),
  ).map(([category, value]) => ({
    category,
    ...value,
    percentage: Math.round((value.completed / value.total) * 100),
  }));

  const byMonth = Object.entries(
    valid.reduce<Record<string, number>>((acc, item) => {
      if (item.completedAt) {
        const month = item.completedAt.slice(0, 7);
        acc[month] = (acc[month] || 0) + 1;
      }
      return acc;
    }, {}),
  ).map(([month, completed]) => ({ month, completed }));

  res.json({
    total: valid.length,
    completed: valid.filter((x) => x.status === "COMPLETATO").length,
    pending: valid.filter((x) => x.status === "ASSEGNATO").length,
    overdue: valid.filter((x) => x.status === "SCADUTO").length,
    byCategory,
    byMonth,
  });
});
