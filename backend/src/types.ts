import { Request } from "express";

export type Role = "ACADEMY" | "EMPLOYEE";
export type AssignmentStatus =
  "ASSEGNATO" | "COMPLETATO" | "SCADUTO" | "ANNULLATO";
export type AuthRequest = Request & { auth?: { id: string; role: Role } };
