"use server";

import { hashPassword, hashResetToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type ResetPasswordState = {
  token: string;
  status?: "success";
  message?: string;
  error?: string;
};

export async function resetPasswordAction(
  _previousState: ResetPasswordState,
  formData: FormData
): Promise<ResetPasswordState> {
  const token = String(formData.get("token") || "").trim();
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");
  const passwordError = validateNewPassword(password, confirmPassword);

  if (!token) {
    return {
      token,
      error: "This password reset link is invalid. Request a new reset link."
    };
  }

  if (passwordError) {
    return {
      token,
      error: passwordError
    };
  }

  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashResetToken(token) },
    select: {
      id: true,
      expiresAt: true,
      usedAt: true,
      user: {
        select: {
          id: true,
          status: true
        }
      }
    }
  });

  if (
    !resetToken ||
    resetToken.usedAt ||
    resetToken.expiresAt <= new Date() ||
    resetToken.user.status !== "ACTIVE"
  ) {
    return {
      token,
      error: "This password reset link is invalid or has expired. Request a new reset link."
    };
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetToken.user.id },
      data: {
        passwordHash: hashPassword(password)
      }
    }),
    prisma.passwordResetToken.updateMany({
      where: {
        userId: resetToken.user.id,
        usedAt: null
      },
      data: {
        usedAt: new Date()
      }
    }),
    prisma.session.updateMany({
      where: {
        userId: resetToken.user.id,
        status: "ACTIVE"
      },
      data: {
        status: "REVOKED",
        revokedAt: new Date()
      }
    })
  ]);

  return {
    token: "",
    status: "success",
    message: "Your password has been reset. You can now sign in with the new password."
  };
}

function validateNewPassword(password: string, confirmPassword: string) {
  if (!password || !confirmPassword) {
    return "Enter and confirm your new password.";
  }

  if (password !== confirmPassword) {
    return "The passwords do not match.";
  }

  if (password.length < 8) {
    return "Your new password must be at least 8 characters long.";
  }

  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
    return "Use at least one uppercase letter, one lowercase letter and one number.";
  }

  return "";
}
