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
import { siteConfig } from "@/lib/site-config";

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

  const redirectUrl = getDownloadRedirectUrl(item.href, request.url);
  const redirectHref = `${redirectUrl.pathname}${redirectUrl.search}${redirectUrl.hash}`;

  await prisma.downloadClick
    .create({
      data: {
        title: item.title,
        slug,
        href:
          redirectUrl.origin === request.nextUrl.origin
            ? redirectHref
            : redirectUrl.href,
        countryCode: getCountryCode(request),
        visitorHash,
        sessionHash,
        referrer: getReferrer(request),
        userAgent: getUserAgent(request)
      }
    })
    .catch(() => null);

  const response = NextResponse.redirect(redirectUrl);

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

function getDownloadRedirectUrl(href: string, requestUrl: string) {
  const fallbackUrl = new URL("/downloads", siteConfig.siteUrl);
  const value = href.trim();

  if (!value) {
    return fallbackUrl;
  }

  try {
    if (value.startsWith("/") && !value.startsWith("//")) {
      return new URL(value, siteConfig.siteUrl);
    }

    const url = new URL(value, requestUrl);

    if (isLocalhostUrl(url) && isInternalDocumentPath(url.pathname)) {
      return new URL(
        `${url.pathname}${url.search}${url.hash}`,
        siteConfig.siteUrl
      );
    }

    return url;
  } catch {
    return fallbackUrl;
  }
}

function isInternalDocumentPath(pathname: string) {
  return pathname.startsWith("/uploads/") || pathname.startsWith("/documents/");
}

function isLocalhostUrl(url: URL) {
  return (
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "::1" ||
    url.hostname === "[::1]"
  );
}
