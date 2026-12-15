import mongoose, { Schema } from "mongoose";

const assignmentSchema = new Schema(
  {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: [true, "Il corso è obbligatorio."],
    },
    employeeId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Il dipendente è obbligatorio."],
    },
    dueDate: {
      type: Date,
      required: [true, "La data di scadenza è obbligatoria."],
    },
    status: {
      type: String,
      enum: ["ASSEGNATO", "COMPLETATO", "SCADUTO", "ANNULLATO"],
      default: "ASSEGNATO",
    },
    completedAt: Date,
  },
  { timestamps: true },
);

assignmentSchema.pre("validate", function (next) {
  const assignment = this as any;
  const assignedAt = assignment.createdAt || new Date();
  if (
    assignment.dueDate &&
    new Date(assignment.dueDate) < new Date(assignedAt)
  ) {
    return next(
      new Error("La scadenza non può precedere la data di assegnazione."),
    );
  }
  if (
    assignment.completedAt &&
    new Date(assignment.completedAt) < new Date(assignedAt)
  ) {
    return next(
      new Error("Il completamento non può precedere la data di assegnazione."),
    );
  }
  next();
});

export const Assignment = mongoose.model("Assignment", assignmentSchema);
