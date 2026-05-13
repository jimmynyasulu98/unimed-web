import { createHash, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { shouldUseSecureCookies } from "@/lib/cookie-security";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "unimed_session";

const SESSION_DURATION_DAYS = 7;

export type AuthUser = {
  id: string;
  name: string | null;
  email: string;
  role: string;
};

export function verifyPassword(password: string, passwordHash: string) {
  const [algorithm, salt, storedHash] = passwordHash.split(":");

  if (algorithm !== "scrypt" || !salt || !storedHash) {
    return false;
  }

  const expected = Buffer.from(storedHash, "hex");
  const actual = scryptSync(password, salt, expected.length);

  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");

  return `scrypt:${salt}:${hash}`;
}

export function hashResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createUserSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + SESSION_DURATION_DAYS);

  const requestHeaders = await headers();
  const forwardedFor = requestHeaders.get("x-forwarded-for");
  const ipAddress = forwardedFor?.split(",")[0]?.trim() || null;

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      ipAddress,
      userAgent: requestHeaders.get("user-agent")
    }
  });

  const cookieStore = await cookies();
  const secure = shouldUseSecureCookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    expires: expiresAt,
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure
  });

  logAuthDebug(`created session cookie; secure=${secure}; expires=${expiresAt.toISOString()}`);
}

export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    logAuthDebug("missing session cookie");
    return null;
  }

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    select: {
      status: true,
      expiresAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true
        }
      }
    }
  });

  if (!session) {
    logAuthDebug("no session row found for cookie");
    return null;
  }

  if (session.status !== "ACTIVE") {
    logAuthDebug(`session is ${session.status}`);
    return null;
  }

  if (session.expiresAt <= new Date()) {
    logAuthDebug(`session expired at ${session.expiresAt.toISOString()}`);
    return null;
  }

  if (session.user.status !== "ACTIVE") {
    logAuthDebug(`user is ${session.user.status}`);
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: session.user.role
  };
});

export async function requireDashboardUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function destroyCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    await prisma.session.updateMany({
      where: {
        tokenHash: hashSessionToken(token),
        status: "ACTIVE"
      },
      data: {
        status: "REVOKED",
        revokedAt: new Date()
      }
    });
  }

  cookieStore.set(SESSION_COOKIE_NAME, "", {
    expires: new Date(0),
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: shouldUseSecureCookies()
  });
}

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function logAuthDebug(message: string) {
  if (process.env.AUTH_DEBUG !== "1") {
    return;
  }

  console.warn(`[auth] ${message}`);
}
