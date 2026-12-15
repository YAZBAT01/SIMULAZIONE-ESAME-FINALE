import mongoose, { Schema } from "mongoose";
import { hashPassword } from "../utils/crypto.js";

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Il nome è obbligatorio."],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "L’email è obbligatoria."],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "La password è obbligatoria."],
      minlength: [8, "La password deve contenere almeno 8 caratteri."],
    },
    role: { type: String, enum: ["ACADEMY", "EMPLOYEE"], required: true },
    department: String,
    // true di default: utenti demo, creati dall'Academy e account preesistenti non devono confermare nulla.
    emailVerified: { type: Boolean, default: true },
    verificationTokenHash: { type: String, select: false },
    verificationExpires: { type: Date, select: false },
    verificationSentAt: { type: Date, select: false },
  },
  { timestamps: true },
);

userSchema.pre("save", async function (next) {
  const user = this as any;
  if (user.isModified("password"))
    user.password = await hashPassword(user.password);
  next();
});

export const User = mongoose.model("User", userSchema);
