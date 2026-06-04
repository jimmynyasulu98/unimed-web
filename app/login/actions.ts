"use server";

import { redirect } from "next/navigation";
import {
  createUserSession,
  destroyCurrentSession,
  verifyPassword
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type LoginState = {
  email: string;
  error?: string;
};

export async function loginAction(
  _previousState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return {
      email,
      error: "Enter your email address and password."
    };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      passwordHash: true,
      status: true
    }
  });

  if (
    !user ||
    user.status !== "ACTIVE" ||
    !verifyPassword(password, user.passwordHash)
  ) {
    return {
      email,
      error: "Invalid email address or password."
    };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() }
  });

  await createUserSession(user.id);
  redirect("/dashboard");
}

export async function logoutAction() {
  await destroyCurrentSession();
  redirect("/login");
}
