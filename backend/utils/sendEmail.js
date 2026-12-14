import nodemailer from "nodemailer";
import { Resend } from "resend";

/**
 * Check whether an external email transport (SMTP or Resend) is configured.
 */
export const isEmailConfigured = () => {
  const hasSmtp = Boolean(
    (process.env.SMTP_USER || process.env.GMAIL_USER) &&
      (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD)
  );
  const hasResend = Boolean(process.env.RESEND_API_KEY);
  return hasSmtp || hasResend;
};

/**
 * Send transactional email via Nodemailer SMTP (Gmail / Brevo) first,
 * falling back to Resend when SMTP credentials are not configured.
 */
const sendEmail = async ({ to, subject, html }) => {
  const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD;

  if (smtpUser && smtpPass) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT) || 465,
      secure: (Number(process.env.SMTP_PORT) || 465) === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    return await transporter.sendMail({
      from: process.env.EMAIL_FROM || `HireProof AI <${smtpUser}>`,
      to,
      subject,
      html,
    });
  }

  if (process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    return await resend.emails.send({
      from: process.env.EMAIL_FROM || "HireProof AI <onboarding@resend.dev>",
      to,
      subject,
      html,
    });
  }

  throw new Error("No email transport configured (set SMTP_USER/SMTP_PASS or RESEND_API_KEY).");
};

export default sendEmail;
