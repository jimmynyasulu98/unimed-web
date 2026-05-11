import nodemailer from "nodemailer";
import { getMailConfig } from "@/lib/infrastructure-config";

type ContactMailInput = {
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
};

type PasswordResetMailInput = {
  email: string;
  name: string | null;
  resetUrl: string;
  expiresInMinutes: number;
};

export async function sendContactNotification(input: ContactMailInput) {
  const mailConfig = getMailConfig();

  if (!mailConfig.configured) {
    return {
      skipped: true
    };
  }

  const transporter = nodemailer.createTransport({
    host: mailConfig.host,
    port: mailConfig.port,
    secure: mailConfig.secure,
    auth: {
      user: mailConfig.user,
      pass: mailConfig.pass
    }
  });

  await transporter.sendMail({
    from: mailConfig.from,
    replyTo: input.email,
    to: mailConfig.contactTo,
    subject: `Website Contact: ${input.subject}`,
    text: [
      "New UNIMED website contact message",
      "",
      `Name: ${input.firstName} ${input.lastName}`,
      `Email: ${input.email}`,
      `Subject: ${input.subject}`,
      "",
      "Message:",
      input.message
    ].join("\n"),
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>New UNIMED website contact message</h2>
        <p><strong>Name:</strong> ${escapeHtml(input.firstName)} ${escapeHtml(input.lastName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(input.email)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(input.subject)}</p>
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(input.message).replace(/\n/g, "<br />")}</p>
      </div>
    `
  });

  return {
    skipped: false
  };
}

export async function sendPasswordResetEmail(input: PasswordResetMailInput) {
  const mailConfig = getMailConfig();

  if (!mailConfig.configured) {
    return {
      skipped: true
    };
  }

  const transporter = nodemailer.createTransport({
    host: mailConfig.host,
    port: mailConfig.port,
    secure: mailConfig.secure,
    auth: {
      user: mailConfig.user,
      pass: mailConfig.pass
    }
  });

  const displayName = input.name || "UNIMED CMS user";

  await transporter.sendMail({
    from: mailConfig.from,
    to: input.email,
    subject: "Reset your UNIMED CMS password",
    text: [
      `Hello ${displayName},`,
      "",
      "We received a request to reset your UNIMED CMS password.",
      `Use this link within ${input.expiresInMinutes} minutes:`,
      input.resetUrl,
      "",
      "If you did not request this, you can safely ignore this email."
    ].join("\n"),
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>Reset your UNIMED CMS password</h2>
        <p>Hello ${escapeHtml(displayName)},</p>
        <p>We received a request to reset your UNIMED CMS password.</p>
        <p>
          <a href="${escapeHtml(input.resetUrl)}" style="display:inline-block;background:#003b8f;color:#ffffff;padding:12px 18px;border-radius:6px;text-decoration:none;font-weight:700;">
            Reset Password
          </a>
        </p>
        <p>This link expires in ${input.expiresInMinutes} minutes.</p>
        <p>If you did not request this, you can safely ignore this email.</p>
      </div>
    `
  });

  return {
    skipped: false
  };
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
