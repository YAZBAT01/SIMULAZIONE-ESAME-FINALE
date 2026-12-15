import { Response } from "express";
import { AssignmentStatus } from "../types.js";

export const toId = (document: any) => ({
  ...document.toObject(),
  id: document._id.toString(),
  _id: undefined,
});

export const publicUser = (user: any) => {
  const value = toId(user);
  delete value.password;
  delete value.verificationTokenHash;
  delete value.verificationExpires;
  delete value.verificationSentAt;
  return value;
};

export const serializeAssignment = (assignment: any) => {
  const value = toId(assignment);
  value.assignedAt = new Date(value.createdAt).toISOString().slice(0, 10);
  value.dueDate = new Date(value.dueDate).toISOString().slice(0, 10);
  if (value.completedAt)
    value.completedAt = new Date(value.completedAt).toISOString().slice(0, 10);
  value.courseId =
    value.courseId?._id?.toString() || value.courseId?.toString();
  value.employeeId =
    value.employeeId?._id?.toString() || value.employeeId?.toString();
  value.course = assignment.courseId?.title
    ? toId(assignment.courseId)
    : undefined;
  value.employee = assignment.employeeId?.name
    ? publicUser(assignment.employeeId)
    : undefined;
  return value;
};

export const effectiveStatus = (assignment: any): AssignmentStatus =>
  assignment.status === "ASSEGNATO" &&
  assignment.dueDate < new Date().toISOString().slice(0, 10)
    ? "SCADUTO"
    : assignment.status;

export const apiError = (error: any, res: Response) => {
  if (error?.code === 11000)
    return res.status(409).json({ message: "L’email è già registrata." });
  return res
    .status(400)
    .json({ message: error?.message || "Dati non validi." });
};
