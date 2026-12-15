import mongoose, { Schema } from "mongoose";

const courseSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Il titolo è obbligatorio."],
      trim: true,
    },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: [true, "La categoria è obbligatoria."],
      trim: true,
    },
    durationHours: {
      type: Number,
      required: true,
      min: [0.01, "La durata deve essere maggiore di zero."],
    },
    mandatory: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Course = mongoose.model("Course", courseSchema);
