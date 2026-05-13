import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  getCurrentUser,
  SESSION_COOKIE_NAME
} from "@/lib/auth";
import { shouldUseSecureCookies } from "@/lib/cookie-security";

export async function GET() {
  if (process.env.AUTH_DEBUG !== "1") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const cookieStore = await cookies();
  const cookieNames = cookieStore.getAll().map((cookie) => cookie.name);
  const user = await getCurrentUser();

  return NextResponse.json({
    nodeEnv: process.env.NODE_ENV,
    secureCookies: shouldUseSecureCookies(),
    secureCookiesEnv: process.env.SECURE_COOKIES || null,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || null,
    hasSessionCookie: cookieNames.includes(SESSION_COOKIE_NAME),
    cookieNames,
    currentUser: user
      ? {
          email: user.email,
          role: user.role
        }
      : null
  });
}
