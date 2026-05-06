"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export type ContactFormState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors?: Partial<Record<ContactField, string>>;
};

type ContactField = "firstName" | "lastName" | "email" | "subject" | "message";

const defaultErrorMessage =
  "Please review the highlighted fields and try again.";

const fieldLimits: Record<ContactField, number> = {
  firstName: 80,
  lastName: 80,
  email: 160,
  subject: 160,
  message: 2000
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const suspiciousPatterns = [
  /<\s*\/?\s*(script|iframe|object|embed|link|style|meta|svg|math)\b/i,
  /\bon[a-z]+\s*=/i,
  /\bjavascript\s*:/i,
  /\bdata\s*:\s*text\/html/i,
  /\bunion\s+select\b/i,
  /\bselect\s+.+\s+from\b/i,
  /\binsert\s+into\b/i,
  /\bupdate\s+\S+\s+set\b/i,
  /\bdelete\s+from\b/i,
  /\bdrop\s+(table|database|schema)\b/i,
  /\balter\s+table\b/i,
  /\btruncate\s+table\b/i,
  /\bexec\s*\(/i,
  /\bxp_[a-z_]+\b/i,
  /(?:--|\/\*|\*\/)/,
  /(?:\bor\b|\band\b)\s+['"]?\d+['"]?\s*=\s*['"]?\d+/i
];

export async function submitContactMessage(
  _previousState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const honeypot = getRawValue(formData, "company");

  if (honeypot) {
    return {
      status: "success",
      message: "Thank you. Your message has been received."
    };
  }

  const rawValues = {
    firstName: getRawValue(formData, "firstName"),
    lastName: getRawValue(formData, "lastName"),
    email: getRawValue(formData, "email"),
    subject: getRawValue(formData, "subject"),
    message: getRawValue(formData, "message")
  };
  const { values, fieldErrors } = validateContactValues(rawValues);

  if (Object.keys(fieldErrors).length) {
    return {
      status: "error",
      message: defaultErrorMessage,
      fieldErrors
    };
  }

  try {
    const requestHeaders = await headers();

    await prisma.contactSubmission.create({
      data: {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email.toLowerCase(),
        subject: values.subject,
        message: values.message,
        ipAddress: getClientIp(requestHeaders),
        userAgent: truncateForStorage(
          requestHeaders.get("user-agent") || undefined,
          500
        )
      }
    });

    return {
      status: "success",
      message:
        "Thank you. Your message has been sent to UNIMED and we will respond soon."
    };
  } catch {
    return {
      status: "error",
      message:
        "We could not save your message right now. Please try again or contact UNIMED directly."
    };
  }
}

function validateContactValues(values: Record<ContactField, string>) {
  const fieldErrors: Partial<Record<ContactField, string>> = {};
  const sanitizedValues = {
    firstName: sanitizeText(values.firstName),
    lastName: sanitizeText(values.lastName),
    email: sanitizeText(values.email).toLowerCase(),
    subject: sanitizeText(values.subject),
    message: sanitizeMessage(values.message)
  };

  if (!sanitizedValues.firstName) {
    fieldErrors.firstName = "First name is required.";
  }

  if (!sanitizedValues.lastName) {
    fieldErrors.lastName = "Last name is required.";
  }

  if (!sanitizedValues.email) {
    fieldErrors.email = "Email address is required.";
  } else if (!emailPattern.test(sanitizedValues.email)) {
    fieldErrors.email = "Enter a valid email address.";
  }

  if (!sanitizedValues.subject) {
    fieldErrors.subject = "Subject is required.";
  } else if (countWords(sanitizedValues.subject) < 2) {
    fieldErrors.subject = "Subject must contain at least 2 words.";
  }

  if (!sanitizedValues.message) {
    fieldErrors.message = "Message is required.";
  } else if (countWords(sanitizedValues.message) < 3) {
    fieldErrors.message = "Message must contain at least 3 words.";
  }

  for (const field of Object.keys(fieldLimits) as ContactField[]) {
    if (sanitizedValues[field].length > fieldLimits[field]) {
      fieldErrors[field] = `Maximum length is ${fieldLimits[field]} characters.`;
    }
  }

  for (const field of Object.keys(sanitizedValues) as ContactField[]) {
    if (containsSuspiciousPayload(sanitizedValues[field])) {
      fieldErrors[field] =
        "This field contains unsupported or unsafe content.";
    }
  }

  return {
    values: sanitizedValues,
    fieldErrors
  };
}

function getRawValue(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function sanitizeText(value: string) {
  return value
    .normalize("NFKC")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function sanitizeMessage(value: string) {
  return value
    .normalize("NFKC")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim();
}

function containsSuspiciousPayload(value: string) {
  return suspiciousPatterns.some((pattern) => pattern.test(value));
}

function countWords(value: string) {
  return value.split(/\s+/).filter(Boolean).length;
}

function getClientIp(requestHeaders: Headers) {
  const forwardedFor = requestHeaders.get("x-forwarded-for");

  if (forwardedFor) {
    return truncateForStorage(forwardedFor.split(",")[0]?.trim(), 80);
  }

  return truncateForStorage(
    requestHeaders.get("x-real-ip") ||
      requestHeaders.get("cf-connecting-ip") ||
      undefined,
    80
  );
}

function truncateForStorage(value: string | undefined, maxLength: number) {
  if (!value) {
    return undefined;
  }

  return value.slice(0, maxLength);
}
