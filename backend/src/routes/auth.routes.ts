import { Router } from "express";
import { EMAIL_PATTERN, RESEND_COOLDOWN_MS } from "../config/env.js";
import { requireAuth, tokenFor } from "../middleware/auth.middleware.js";
import { User } from "../models/User.js";
import { sendVerificationEmail } from "../services/mail.service.js";
import { AuthRequest } from "../types.js";
import { hashToken, newVerification, verifyPassword } from "../utils/crypto.js";
import { apiError, publicUser } from "../utils/serializers.js";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const department = String(req.body.department || "").trim() || undefined;
    if (!EMAIL_PATTERN.test(email))
      return res
        .status(400)
        .json({ message: "Inserisci un indirizzo email valido." });

    const existing = await User.findOne({ email });
    if (existing) {
      return res
        .status(409)
        .json(
          existing.emailVerified === false
            ? {
                code: "EMAIL_NOT_VERIFIED",
                message:
                  "Registrazione già avviata per questa email: controlla la posta oppure richiedi un nuovo link di conferma.",
              }
            : { message: "L’email è già registrata." },
        );
    }

    const { token, fields } = newVerification();
    const user = await User.create({
      name,
      email,
      password: String(req.body.password || ""),
      role: "EMPLOYEE",
      department,
      emailVerified: false,
      ...fields,
    });

    try {
      await sendVerificationEmail(user.email, user.name, token);
    } catch (mailError) {
      console.error("Invio email di conferma non riuscito:", mailError);
      await User.deleteOne({ _id: user._id });
      return res
        .status(502)
        .json({
          message:
            "Non è stato possibile inviare l’email di conferma. Riprova più tardi.",
        });
    }

    return res.status(201).json({
      message:
        "Registrazione ricevuta: controlla la tua email per confermare l’indirizzo.",
      email: user.email,
    });
  } catch (error) {
    return apiError(error, res);
  }
});

authRouter.post("/verify-email", async (req, res) => {
  try {
    const token = String(req.body.token || "");
    const user = token
      ? await User.findOneAndUpdate(
          {
            verificationTokenHash: hashToken(token),
            verificationExpires: { $gt: new Date() },
          },
          {
            $set: { emailVerified: true },
            $unset: {
              verificationTokenHash: 1,
              verificationExpires: 1,
              verificationSentAt: 1,
            },
          },
        )
      : null;

    if (!user) {
      return res.status(400).json({
        message:
          "Il link di conferma non è valido o è scaduto. Se hai già confermato l’email puoi accedere, altrimenti richiedi un nuovo link.",
      });
    }
    return res.json({ message: "Email confermata: ora puoi accedere." });
  } catch (error) {
    return apiError(error, res);
  }
});

authRouter.post("/resend-verification", async (req, res) => {
  const generic = {
    message:
      "Se esiste una registrazione in attesa di conferma per questo indirizzo, riceverai una nuova email.",
  };
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const user = await User.findOne({ email, emailVerified: false }).select(
      "+verificationSentAt",
    );
    if (!user) return res.json(generic);

    const sentAt = (user as any).verificationSentAt as Date | undefined;
    if (sentAt && Date.now() - sentAt.getTime() < RESEND_COOLDOWN_MS)
      return res.json(generic);

    const { token, fields } = newVerification();
    await User.updateOne({ _id: user._id }, { $set: fields });
    await sendVerificationEmail(user.email, user.name, token);
    return res.json(generic);
  } catch (error) {
    console.error("Reinvio email di conferma non riuscito:", error);
    return res
      .status(502)
      .json({
        message:
          "Non è stato possibile inviare l’email di conferma. Riprova più tardi.",
      });
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({
      email: String(req.body.email || "")
        .trim()
        .toLowerCase(),
    });
    if (
      !user ||
      !(await verifyPassword(user.password, String(req.body.password ?? "")))
    ) {
      return res
        .status(401)
        .json({ message: "Email o password non corretti." });
    }
    if (user.emailVerified === false) {
      return res.status(403).json({
        code: "EMAIL_NOT_VERIFIED",
        message:
          "Devi confermare il tuo indirizzo email prima di accedere. Controlla la posta o richiedi un nuovo link.",
      });
    }
    return res.json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) {
    return apiError(error, res);
  }
});

authRouter.post("/logout", requireAuth, (_req, res) => res.status(204).send());

authRouter.get("/me", requireAuth, async (req: AuthRequest, res) => {
  const user = await User.findById(req.auth!.id);
  return user
    ? res.json(publicUser(user))
    : res.status(401).json({ message: "Utente non trovato." });
});
