import nodemailer from "nodemailer";
import { getMailConfig } from "@/lib/infrastructure-config";

type ContactMailInput = {
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
  copyTo?: string[];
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
    bcc: input.copyTo?.length ? input.copyTo : undefined,
    from: mailConfig.from,
    replyTo: input.email,
    to: mailConfig.contactTo,
    subject: `UNIMED Website Contact: ${input.subject}`,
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
      <div style="margin:0;padding:24px;background:#f6f9fd;font-family:Arial,Helvetica,sans-serif;color:#0f172a;line-height:1.6;">
        <div style="max-width:680px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
          <div style="background:#003b8f;padding:22px 24px;color:#ffffff;">
            <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#f5c542;">
              UNIMED Website
            </p>
            <h2 style="margin:0;font-size:22px;line-height:1.3;font-weight:800;">
              New contact message
            </h2>
          </div>

          <div style="padding:24px;">
            <table role="presentation" style="width:100%;border-collapse:collapse;margin:0 0 22px;">
              <tr>
                <td style="width:110px;padding:10px 0;border-bottom:1px solid #edf2f7;color:#64748b;font-size:13px;font-weight:700;text-transform:uppercase;">
                  Name
                </td>
                <td style="padding:10px 0;border-bottom:1px solid #edf2f7;font-size:15px;font-weight:700;">
                  ${escapeHtml(input.firstName)} ${escapeHtml(input.lastName)}
                </td>
              </tr>
              <tr>
                <td style="width:110px;padding:10px 0;border-bottom:1px solid #edf2f7;color:#64748b;font-size:13px;font-weight:700;text-transform:uppercase;">
                  Email
                </td>
                <td style="padding:10px 0;border-bottom:1px solid #edf2f7;font-size:15px;">
                  <a href="mailto:${escapeHtml(input.email)}" style="color:#003b8f;font-weight:700;text-decoration:none;">
                    ${escapeHtml(input.email)}
                  </a>
                </td>
              </tr>
              <tr>
                <td style="width:110px;padding:10px 0;color:#64748b;font-size:13px;font-weight:700;text-transform:uppercase;">
                  Subject
                </td>
                <td style="padding:10px 0;font-size:15px;font-weight:700;">
                  ${escapeHtml(input.subject)}
                </td>
              </tr>
            </table>

            <div style="margin-top:4px;">
              <p style="margin:0 0 10px;color:#64748b;font-size:13px;font-weight:700;text-transform:uppercase;">
                Message
              </p>
              <div style="background:#f8fafc;border-left:4px solid #f5c542;border-radius:8px;padding:16px 18px;color:#1f2937;font-size:15px;line-height:1.7;">
                ${escapeHtml(input.message).replace(/\n/g, "<br />")}
              </div>
            </div>
          </div>

          <div style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;color:#64748b;font-size:12px;">
            This message was submitted through the UNIMED website contact form.
          </div>
        </div>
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
