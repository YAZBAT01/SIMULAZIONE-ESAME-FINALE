import { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AuthRequest, Role } from "../types.js";

export const tokenFor = (user: any) =>
  jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: "8h",
  });

export function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token)
    return res.status(401).json({ message: "Autenticazione richiesta." });
  try {
    req.auth = jwt.verify(token, env.jwtSecret) as { id: string; role: Role };
    return next();
  } catch {
    return res.status(401).json({ message: "Sessione non valida o scaduta." });
  }
}

export function requireAcademy(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  if (req.auth?.role !== "ACADEMY") {
    return res
      .status(403)
      .json({ message: "Operazione riservata al referente Academy." });
  }
  return next();
}
