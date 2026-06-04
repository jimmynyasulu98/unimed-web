import { createHash, randomBytes } from "crypto";
import type { NextRequest } from "next/server";
import { shouldUseSecureCookies } from "@/lib/cookie-security";
import { prisma } from "@/lib/prisma";

export const ANALYTICS_VISITOR_COOKIE = "unimed_visitor";
export const ANALYTICS_SESSION_COOKIE = "unimed_visit_session";

const VISITOR_MAX_AGE = 60 * 60 * 24 * 365;
const MAX_PATH_LENGTH = 240;

export type AnalyticsIdentity = {
  visitorToken: string;
  sessionToken: string;
  isNewVisitor: boolean;
  isNewSession: boolean;
};

export type AnalyticsSummary = {
  todayPageViews: number;
  weekPageViews: number;
  monthPageViews: number;
  downloadClicks: number;
  topCountries: Array<{ country: string; views: number }>;
  topPages: Array<{ path: string; views: number }>;
  selectedMonth: string;
  selectedYear: number;
  dailyPageViews: Array<{ date: string; day: number; views: number }>;
  monthlyPageViews: Array<{ month: string; monthNumber: number; views: number }>;
};

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec"
];

export function getAnalyticsIdentity(request: NextRequest): AnalyticsIdentity {
  const visitorCookie = request.cookies.get(ANALYTICS_VISITOR_COOKIE)?.value;
  const sessionCookie = request.cookies.get(ANALYTICS_SESSION_COOKIE)?.value;

  return {
    visitorToken: visitorCookie || randomBytes(24).toString("base64url"),
    sessionToken: sessionCookie || randomBytes(24).toString("base64url"),
    isNewVisitor: !visitorCookie,
    isNewSession: !sessionCookie
  };
}

export function hashAnalyticsToken(value: string) {
  const salt =
    process.env.ANALYTICS_SALT ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "unimed-basic-analytics";

  return createHash("sha256").update(`${salt}:${value}`).digest("hex");
}

export function getCountryCode(request: NextRequest) {
  const headers = request.headers;
  const country =
    headers.get("x-vercel-ip-country") ||
    headers.get("cf-ipcountry") ||
    headers.get("x-country-code") ||
    headers.get("cloudfront-viewer-country");

  if (!country || country.toLowerCase() === "xx") {
    return "Unknown";
  }

  return country.toUpperCase().slice(0, 32);
}

export function getReferrer(request: NextRequest) {
  const referrer = request.headers.get("referer");
  return referrer ? referrer.slice(0, 500) : null;
}

export function getUserAgent(request: NextRequest) {
  const userAgent = request.headers.get("user-agent");
  return userAgent ? userAgent.slice(0, 500) : null;
}

export function normalizeTrackedPath(value: unknown) {
  if (typeof value !== "string") {
    return "/";
  }

  const path = value.split("?")[0]?.trim() || "/";

  if (!path.startsWith("/")) {
    return "/";
  }

  return path.slice(0, MAX_PATH_LENGTH);
}

export function shouldTrackPath(path: string) {
  return !(
    path.startsWith("/api") ||
    path.startsWith("/dashboard") ||
    path.startsWith("/login") ||
    path.startsWith("/_next")
  );
}

export async function getAnalyticsSummary(options?: {
  month?: string | null;
  year?: string | number | null;
}): Promise<AnalyticsSummary> {
  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const week = new Date(now);
  week.setUTCDate(week.getUTCDate() - 7);
  const month = new Date(now);
  month.setUTCDate(month.getUTCDate() - 30);
  const selectedMonth = normalizeMonthOption(options?.month, now);
  const selectedYear = normalizeYearOption(options?.year, now);
  const [monthStart, monthEnd] = getMonthRange(selectedMonth);
  const [yearStart, yearEnd] = getYearRange(selectedYear);

  const [
    todayPageViews,
    weekPageViews,
    monthPageViews,
    downloadClicks,
    countryGroups,
    pageGroups,
    dailyRows,
    monthlyRows
  ] = await Promise.all([
    prisma.pageView.count({ where: { createdAt: { gte: today } } }),
    prisma.pageView.count({ where: { createdAt: { gte: week } } }),
    prisma.pageView.count({ where: { createdAt: { gte: month } } }),
    prisma.downloadClick.count({ where: { createdAt: { gte: month } } }),
    prisma.pageView.groupBy({
      by: ["countryCode"],
      where: { createdAt: { gte: month } },
      _count: { _all: true },
      orderBy: { _count: { countryCode: "desc" } },
      take: 5
    }),
    prisma.pageView.groupBy({
      by: ["path"],
      where: {
        createdAt: {
          gte: monthStart,
          lt: monthEnd
        }
      },
      _count: { _all: true },
      orderBy: { _count: { path: "desc" } },
      take: 12
    }),
    prisma.$queryRaw<Array<{ day: Date; views: bigint }>>`
      SELECT date_trunc('day', created_at) AS day, COUNT(*)::bigint AS views
      FROM page_views
      WHERE created_at >= ${monthStart} AND created_at < ${monthEnd}
      GROUP BY day
      ORDER BY day ASC
    `,
    prisma.$queryRaw<Array<{ month: Date; views: bigint }>>`
      SELECT date_trunc('month', created_at) AS month, COUNT(*)::bigint AS views
      FROM page_views
      WHERE created_at >= ${yearStart} AND created_at < ${yearEnd}
      GROUP BY month
      ORDER BY month ASC
    `
  ]);

  return {
    todayPageViews,
    weekPageViews,
    monthPageViews,
    downloadClicks,
    topCountries: countryGroups.map((item) => ({
      country: item.countryCode || "Unknown",
      views: item._count._all
    })),
    topPages: pageGroups.map((item) => ({
      path: item.path,
      views: item._count._all
    })),
    selectedMonth,
    selectedYear,
    dailyPageViews: buildDailyPageViews(selectedMonth, dailyRows),
    monthlyPageViews: buildMonthlyPageViews(monthlyRows)
  };
}

function normalizeMonthOption(value: string | null | undefined, fallback: Date) {
  if (value && /^\d{4}-\d{2}$/.test(value)) {
    return value;
  }

  return `${fallback.getUTCFullYear()}-${String(fallback.getUTCMonth() + 1).padStart(2, "0")}`;
}

function normalizeYearOption(value: string | number | null | undefined, fallback: Date) {
  const year = Number(value);

  if (Number.isInteger(year) && year >= 2020 && year <= 2100) {
    return year;
  }

  return fallback.getUTCFullYear();
}

function getMonthRange(monthValue: string): [Date, Date] {
  const [year, month] = monthValue.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));

  return [start, end];
}

function getYearRange(year: number): [Date, Date] {
  return [new Date(Date.UTC(year, 0, 1)), new Date(Date.UTC(year + 1, 0, 1))];
}

function buildDailyPageViews(
  selectedMonth: string,
  rows: Array<{ day: Date; views: bigint }>
) {
  const [year, month] = selectedMonth.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const counts = new Map(
    rows.map((row) => [row.day.toISOString().slice(0, 10), Number(row.views)])
  );

  return Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1;
    const date = `${selectedMonth}-${String(day).padStart(2, "0")}`;

    return {
      date,
      day,
      views: counts.get(date) || 0
    };
  });
}

function buildMonthlyPageViews(rows: Array<{ month: Date; views: bigint }>) {
  const counts = new Map(
    rows.map((row) => [row.month.getUTCMonth() + 1, Number(row.views)])
  );

  return MONTH_LABELS.map((month, index) => ({
    month,
    monthNumber: index + 1,
    views: counts.get(index + 1) || 0
  }));
}

export const visitorCookieOptions = {
  httpOnly: true,
  maxAge: VISITOR_MAX_AGE,
  path: "/",
  sameSite: "lax" as const,
  secure: shouldUseSecureCookies()
};

export const sessionCookieOptions = {
  httpOnly: true,
  path: "/",
  sameSite: "lax" as const,
  secure: shouldUseSecureCookies()
};
