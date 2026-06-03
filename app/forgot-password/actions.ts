"use server";

import { randomBytes } from "crypto";
import { hashResetToken } from "@/lib/auth";
import { sendPasswordResetEmail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { absoluteUrl } from "@/lib/site-config";

const RESET_TOKEN_MINUTES = 30;
const RESET_REQUEST_COOLDOWN_MINUTES = 5;

const genericSuccess =
  "If an active account exists for that email address, a password reset link has been sent.";

export type ForgotPasswordState = {
  email: string;
  status?: "success";
  message?: string;
  error?: string;
};

export async function forgotPasswordAction(
  _previousState: ForgotPasswordState,
  formData: FormData
): Promise<ForgotPasswordState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();

  if (!email) {
    return {
      email,
      error: "Enter your email address."
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      email,
      error: "Enter a valid email address."
    };
  }

  const successState: ForgotPasswordState = {
    email,
    status: "success",
    message: genericSuccess
  };

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      status: true
    }
  });

  if (!user || user.status !== "ACTIVE") {
    return successState;
  }

  const cooldownStart = new Date(
    Date.now() - RESET_REQUEST_COOLDOWN_MINUTES * 60 * 1000
  );
  const recentToken = await prisma.passwordResetToken.findFirst({
    where: {
      userId: user.id,
      usedAt: null,
      createdAt: {
        gte: cooldownStart
      }
    },
    select: { id: true }
  });

  if (recentToken) {
    return successState;
  }

  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + RESET_TOKEN_MINUTES * 60 * 1000);

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash: hashResetToken(token),
      expiresAt
    }
  });

  try {
    await sendPasswordResetEmail({
      email: user.email,
      name: user.name,
      resetUrl: absoluteUrl(`/reset-password?token=${encodeURIComponent(token)}`),
      expiresInMinutes: RESET_TOKEN_MINUTES
    });
  } catch (error) {
    console.error("Password reset email failed", error);
  }

  return successState;
}
