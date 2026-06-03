import { NextRequest, NextResponse } from "next/server";
import {
  ANALYTICS_SESSION_COOKIE,
  ANALYTICS_VISITOR_COOKIE,
  getAnalyticsIdentity,
  getCountryCode,
  getReferrer,
  getUserAgent,
  hashAnalyticsToken,
  sessionCookieOptions,
  visitorCookieOptions
} from "@/lib/analytics";
import { downloadItems } from "@/lib/downloads-data";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    slug: string;
  }>;
};

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { slug } = await params;
  const item =
    (await getDownload(slug)) ||
    downloadItems.find((download) => (download.slug || slugify(download.title)) === slug);

  if (!item) {
    return NextResponse.redirect(new URL("/downloads", request.url));
  }

  const identity = getAnalyticsIdentity(request);
  const visitorHash = hashAnalyticsToken(identity.visitorToken);
  const sessionHash = hashAnalyticsToken(identity.sessionToken);

  await prisma.downloadClick
    .create({
      data: {
        title: item.title,
        slug,
        href: item.href,
        countryCode: getCountryCode(request),
        visitorHash,
        sessionHash,
        referrer: getReferrer(request),
        userAgent: getUserAgent(request)
      }
    })
    .catch(() => null);

  const response = NextResponse.redirect(new URL(item.href, request.url));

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

async function getDownload(slug: string) {
  try {
    return await prisma.download.findFirst({
      where: {
        slug,
        published: true
      },
      select: {
        title: true,
        href: true
      }
    });
  } catch {
    return null;
  }
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
