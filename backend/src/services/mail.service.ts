import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const mailer = env.smtpHost
  ? nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpSecure,
      auth: env.smtpUser
        ? { user: env.smtpUser, pass: env.smtpPass }
        : undefined,
    })
  : null;

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      (
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        }) as Record<string, string>
      )[char],
  );

export async function sendVerificationEmail(
  to: string,
  name: string,
  token: string,
): Promise<void> {
  const link = `${env.appUrl}/conferma-email?token=${token}`;
  if (!mailer) {
    console.log(`[SMTP non configurato] Link di conferma per ${to}: ${link}`);
    return;
  }
  await mailer.sendMail({
    from: env.mailFrom,
    to,
    subject: "Conferma il tuo indirizzo email – Academy Aziendale",
    text: `Ciao ${name},

per attivare il tuo account Academy Aziendale conferma il tuo indirizzo email aprendo questo link (valido 24 ore):
${link}

Se non hai richiesto tu la registrazione, ignora questo messaggio.`,
    html: `<p>Ciao ${escapeHtml(name)},</p><p>per attivare il tuo account Academy Aziendale conferma il tuo indirizzo email (il link è valido 24 ore):</p><p><a href="${link}">Conferma email</a></p><p>Se il pulsante non funziona, copia questo indirizzo nel browser:<br>${link}</p><p>Se non hai richiesto tu la registrazione, ignora questo messaggio.</p>`,
  });
}
