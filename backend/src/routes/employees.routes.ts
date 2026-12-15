import { Router } from "express";
import { requireAcademy, requireAuth } from "../middleware/auth.middleware.js";
import { User } from "../models/User.js";
import { apiError, publicUser } from "../utils/serializers.js";

export const employeesRouter = Router();

employeesRouter.get("/", requireAuth, requireAcademy, async (_req, res) => {
  const employees = await User.find({ role: "EMPLOYEE" });
  res.json(employees.map(publicUser));
});

employeesRouter.post("/", requireAuth, requireAcademy, async (req, res) => {
  try {
    const user = await User.create({ ...req.body, role: "EMPLOYEE" });
    res.status(201).json(publicUser(user));
  } catch (error) {
    apiError(error, res);
  }
});
