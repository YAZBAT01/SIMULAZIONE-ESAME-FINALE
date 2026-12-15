import cors from "cors";
import express from "express";
import swaggerUi from "swagger-ui-express";
import { openApiSpec } from "./docs/openapi.js";
import { assignmentsRouter } from "./routes/assignments.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { coursesRouter } from "./routes/courses.routes.js";
import { employeesRouter } from "./routes/employees.routes.js";
import { reportsRouter } from "./routes/reports.routes.js";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, {
      swaggerOptions: { persistAuthorization: true },
    }),
  );

  app.use("/api/auth", authRouter);
  app.use("/api/courses", coursesRouter);
  app.use("/api/employees", employeesRouter);
  app.use("/api/assignments", assignmentsRouter);
  app.use("/api/reports", reportsRouter);

  return app;
}
