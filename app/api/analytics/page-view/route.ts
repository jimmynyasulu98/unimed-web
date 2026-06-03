import { NextRequest, NextResponse } from "next/server";
import {
  ANALYTICS_SESSION_COOKIE,
  ANALYTICS_VISITOR_COOKIE,
  getAnalyticsIdentity,
  getCountryCode,
  getReferrer,
  getUserAgent,
  hashAnalyticsToken,
  normalizeTrackedPath,
  sessionCookieOptions,
  shouldTrackPath,
  visitorCookieOptions
} from "@/lib/analytics";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  let payload: { path?: unknown } = {};

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const path = normalizeTrackedPath(payload.path);

  if (!shouldTrackPath(path)) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const identity = getAnalyticsIdentity(request);
  const visitorHash = hashAnalyticsToken(identity.visitorToken);
  const sessionHash = hashAnalyticsToken(identity.sessionToken);
  const countryCode = getCountryCode(request);

  try {
    await prisma.pageView.create({
      data: {
        path,
        countryCode,
        visitorHash,
        sessionHash,
        referrer: getReferrer(request),
        userAgent: getUserAgent(request)
      }
    });
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("UNIMED analytics write failed", error);
    }

    return NextResponse.json(
      {
        ok: false,
        error:
          process.env.NODE_ENV === "development"
            ? "Analytics database write failed. Check the dev server console."
            : "Analytics database write failed."
      },
      { status: 500 }
    );
  }

  const response = NextResponse.json({ ok: true });

  if (identity.isNewVisitor) {
    response.cookies.set(
      ANALYTICS_VISITOR_COOKIE,
      identity.visitorToken,
      visitorCookieOptions
    );
  }

  if (identity.isNewSession) {
    response.cookies.set(
      ANALYTICS_SESSION_COOKIE,
      identity.sessionToken,
      sessionCookieOptions
    );
  }

  return response;
}
