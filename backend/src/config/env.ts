import "dotenv/config";

export const env = {
  port: Number(process.env.PORT || 3000),
  mongoUri:
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/academy_aziendale",
  jwtSecret: process.env.JWT_SECRET || "sviluppo-sostituire-con-segreto-sicuro",
  appUrl: (process.env.APP_URL || "http://localhost:4200").replace(/\/$/, ""),
  smtpHost: process.env.SMTP_HOST || "",
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure: process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE === "true"
    : Number(process.env.SMTP_PORT || 587) === 465,
  smtpUser: process.env.SMTP_USER || "",
  smtpPass: process.env.SMTP_PASS || "",
  mailFrom:
    process.env.MAIL_FROM || "Academy Aziendale <no-reply@academy.local>",
};

export const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
export const RESEND_COOLDOWN_MS = 60 * 1000;
export const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
