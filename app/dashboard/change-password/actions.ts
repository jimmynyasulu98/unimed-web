"use server";

import { cookies } from "next/headers";
import {
  hashPassword,
  hashSessionToken,
  requireDashboardUser,
  SESSION_COOKIE_NAME,
  verifyPassword
} from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

export type ChangePasswordState = {
  status?: "success";
  message?: string;
  error?: string;
};

export async function changePasswordAction(
  _previousState: ChangePasswordState,
  formData: FormData
): Promise<ChangePasswordState> {
  const user = await requireDashboardUser();
  const currentPassword = String(formData.get("currentPassword") || "");
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");
  const passwordError = validateNewPassword(password, confirmPassword);

  if (!currentPassword) {
    return {
      error: "Enter your current password."
    };
  }

  if (passwordError) {
    return {
      error: passwordError
    };
  }

  if (currentPassword === password) {
    return {
      error: "Choose a new password that is different from your current password."
    };
  }

  const account = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      passwordHash: true,
      status: true
    }
  });

  if (!account || account.status !== "ACTIVE") {
    return {
      error: "Your account is not available."
    };
  }

  if (!verifyPassword(currentPassword, account.passwordHash)) {
    return {
      error: "The current password is incorrect."
    };
  }

  const cookieStore = await cookies();
  const currentSessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const currentTokenHash = currentSessionToken
    ? hashSessionToken(currentSessionToken)
    : null;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: hashPassword(password)
      }
    }),
    prisma.session.updateMany({
      where: {
        userId: user.id,
        status: "ACTIVE",
        ...(currentTokenHash
          ? {
              tokenHash: {
                not: currentTokenHash
              }
            }
          : {})
      },
      data: {
        status: "REVOKED",
        revokedAt: new Date()
      }
    })
  ]);

  await prisma.passwordResetToken.updateMany({
    where: {
      userId: user.id,
      usedAt: null
    },
    data: {
      usedAt: new Date()
    }
  });

  await logAuditEvent({
    actor: user,
    action: "PASSWORD",
    entityType: "User",
    entityId: user.id,
    entityLabel: user.email,
    summary: `${user.email} changed their password.`
  });

  return {
    status: "success",
    message: "Your password has been changed successfully."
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
