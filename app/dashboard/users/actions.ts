"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hashPassword, requireAdminUser } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

export type CreateUserState = {
  values: {
    name: string;
    email: string;
    role: string;
    status: string;
  };
  error?: string;
  message?: string;
};

const roleValues = new Set(["ADMIN", "ACCOUNTING", "EDITOR", "USER"]);
const statusValues = new Set(["ACTIVE", "DISABLED"]);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function createDashboardUserAction(
  _previousState: CreateUserState,
  formData: FormData
): Promise<CreateUserState> {
  const actor = await requireAdminUser();
  const values = getUserValues(formData);
  const password = String(formData.get("password") || "");
  const error = validateNewUser(values, password);

  if (error) {
    return {
      values,
      error
    };
  }

  const existing = await prisma.user.findUnique({
    where: { email: values.email },
    select: { id: true }
  });

  if (existing) {
    return {
      values,
      error: "A user with this email address already exists."
    };
  }

  const user = await prisma.user.create({
    data: {
      name: values.name || null,
      email: values.email,
      passwordHash: hashPassword(password),
      role: values.role as "ADMIN" | "ACCOUNTING" | "EDITOR" | "USER",
      status: values.status as "ACTIVE" | "DISABLED",
      emailVerifiedAt: new Date()
    }
  });

  await logAuditEvent({
    actor,
    action: "CREATE",
    entityType: "User",
    entityId: user.id,
    entityLabel: user.email,
    summary: `Created user account ${user.email}.`,
    metadata: {
      role: user.role,
      status: user.status
    }
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/users");

  return {
    values: emptyUserValues,
    message: `Created ${user.email}.`
  };
}

export async function updateDashboardUserAction(formData: FormData) {
  const actor = await requireAdminUser();
  const id = String(formData.get("id") || "").trim();
  const name = cleanText(String(formData.get("name") || ""));
  const role = String(formData.get("role") || "USER");
  const status = String(formData.get("status") || "ACTIVE");

  if (!id || !roleValues.has(role) || !statusValues.has(status)) {
    redirect("/dashboard/users");
  }

  const existing = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      role: true,
      status: true
    }
  });

  if (!existing) {
    redirect("/dashboard/users");
  }

  if (existing.id === actor.id && (role !== "ADMIN" || status !== "ACTIVE")) {
    redirect("/dashboard/users");
  }

  if (
    existing.role === "ADMIN" &&
    existing.status === "ACTIVE" &&
    (role !== "ADMIN" || status !== "ACTIVE")
  ) {
    const activeAdmins = await prisma.user.count({
      where: {
        role: "ADMIN",
        status: "ACTIVE"
      }
    });

    if (activeAdmins <= 1) {
      redirect("/dashboard/users");
    }
  }

  const user = await prisma.user.update({
    where: { id },
    data: {
      name: name || null,
      role: role as "ADMIN" | "ACCOUNTING" | "EDITOR" | "USER",
      status: status as "ACTIVE" | "DISABLED"
    }
  });

  if (user.status === "DISABLED") {
    await prisma.session.updateMany({
      where: {
        userId: user.id,
        status: "ACTIVE"
      },
      data: {
        status: "REVOKED",
        revokedAt: new Date()
      }
    });
  }

  await logAuditEvent({
    actor,
    action: "UPDATE",
    entityType: "User",
    entityId: user.id,
    entityLabel: user.email,
    summary: `Updated user account ${user.email}.`,
    metadata: {
      role: user.role,
      status: user.status
    }
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/users");
  redirect("/dashboard/users");
}

export async function deleteDashboardUserAction(formData: FormData) {
  const actor = await requireAdminUser();
  const id = String(formData.get("id") || "").trim();

  if (!id || id === actor.id) {
    redirect("/dashboard/users");
  }

  const existing = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      role: true,
      status: true
    }
  });

  if (!existing) {
    redirect("/dashboard/users");
  }

  if (existing.role === "ADMIN" && existing.status === "ACTIVE") {
    const activeAdmins = await prisma.user.count({
      where: {
        role: "ADMIN",
        status: "ACTIVE"
      }
    });

    if (activeAdmins <= 1) {
      redirect("/dashboard/users");
    }
  }

  await prisma.user.delete({
    where: { id }
  });

  await logAuditEvent({
    actor,
    action: "DELETE",
    entityType: "User",
    entityId: existing.id,
    entityLabel: existing.email,
    summary: `Deleted user account ${existing.email}.`,
    metadata: {
      role: existing.role,
      status: existing.status
    }
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/users");
  redirect("/dashboard/users");
}

const emptyUserValues = {
  name: "",
  email: "",
  role: "EDITOR",
  status: "ACTIVE"
};

function getUserValues(formData: FormData): CreateUserState["values"] {
  return {
    name: cleanText(String(formData.get("name") || "")),
    email: cleanText(String(formData.get("email") || "")).toLowerCase(),
    role: String(formData.get("role") || "EDITOR"),
    status: String(formData.get("status") || "ACTIVE")
  };
}

function validateNewUser(values: CreateUserState["values"], password: string) {
  if (!values.email || !emailPattern.test(values.email)) {
    return "Enter a valid email address.";
  }

  if (!roleValues.has(values.role)) {
    return "Choose a valid user role.";
  }

  if (!statusValues.has(values.status)) {
    return "Choose a valid user status.";
  }

  if (password.length < 8) {
    return "Password must be at least 8 characters long.";
  }

  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
    return "Password must include uppercase, lowercase and a number.";
  }

  return "";
}

function cleanText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}
