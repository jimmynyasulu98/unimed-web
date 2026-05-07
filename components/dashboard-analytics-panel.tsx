"use client";

import { useEffect, useState } from "react";
import type { AnalyticsSummary } from "@/lib/analytics";

const thisYear = new Date().getFullYear();
const years = Array.from({ length: 6 }, (_, index) => thisYear - index);

export function DashboardAnalyticsPanel({
  initialSummary
}: {
  initialSummary: AnalyticsSummary;
}) {
  const [summary, setSummary] = useState(initialSummary);
  const [selectedMonth, setSelectedMonth] = useState(initialSummary.selectedMonth);
  const [selectedYear, setSelectedYear] = useState(String(initialSummary.selectedYear));
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function refreshSummary() {
      setIsLoading(true);

      try {
        const params = new URLSearchParams({
          month: selectedMonth,
          year: selectedYear
        });
        const response = await fetch(`/api/analytics/summary?${params}`, {
          cache: "no-store"
        });

        if (!response.ok) {
          return;
        }

        const nextSummary = (await response.json()) as AnalyticsSummary;

        if (!ignore) {
          setSummary(nextSummary);
          setLastUpdated(new Date());
        }
      } catch {
        // Keep the last known values if the dashboard refresh fails.
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    if (
      selectedMonth !== summary.selectedMonth ||
      Number(selectedYear) !== summary.selectedYear
    ) {
      refreshSummary();
    }

    return () => {
      ignore = true;
    };
  }, [selectedMonth, selectedYear, summary.selectedMonth, summary.selectedYear]);

  const maxDailyViews = Math.max(
    1,
    ...summary.dailyPageViews.map((item) => item.views)
  );
  const maxMonthlyViews = Math.max(
    1,
    ...summary.monthlyPageViews.map((item) => item.views)
  );
  const maxPageViews = Math.max(
    1,
    ...summary.topPages.map((item) => item.views)
  );

  return (
    <div className="grid gap-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="grid gap-1 text-[11px] font-black text-muted-foreground">
          Month
          <input
            className="h-9 rounded-md border bg-white px-2 text-xs font-bold text-brand-navy"
            onChange={(event) => setSelectedMonth(event.target.value)}
            type="month"
            value={selectedMonth}
          />
        </label>
        <label className="grid gap-1 text-[11px] font-black text-muted-foreground">
          Year
          <select
            className="h-9 rounded-md border bg-white px-2 text-xs font-bold text-brand-navy"
            onChange={(event) => setSelectedYear(event.target.value)}
            value={selectedYear}
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button
        className="w-fit rounded-md border px-3 py-1.5 text-xs font-black text-brand-blue transition hover:border-brand-gold hover:text-brand-gold disabled:opacity-60"
        disabled={isLoading}
        onClick={() => refreshAnalytics(selectedMonth, selectedYear, setSummary, setLastUpdated, setIsLoading)}
        type="button"
      >
        {isLoading ? "Loading..." : "Refresh Analytics"}
      </button>

      <div className="grid grid-cols-2 gap-2">
        {[
          ["Today", summary.todayPageViews],
          ["7 Days", summary.weekPageViews],
          ["30 Days", summary.monthPageViews],
          ["Downloads", summary.downloadClicks]
        ].map(([label, value]) => (
          <div className="rounded-md border bg-white p-2.5" key={label}>
            <p className="text-[11px] font-bold text-muted-foreground">
              {label}
            </p>
            <p className="mt-1 text-lg font-black text-brand-navy">{value}</p>
          </div>
        ))}
      </div>

      <div>
        <p className="text-xs font-black text-brand-navy">
          Daily Page Views - {formatMonthLabel(selectedMonth)}
        </p>
        <div className="mt-2 grid max-h-32 gap-1 overflow-y-auto pr-1">
          {summary.dailyPageViews.map((item) => (
            <div
              className="grid grid-cols-[34px_1fr_34px] items-center gap-2 text-[11px]"
              key={item.date}
            >
              <span className="font-bold text-muted-foreground">{item.day}</span>
              <span className="h-1.5 overflow-hidden rounded-full bg-border">
                <span
                  className="block h-full rounded-full bg-brand-blue"
                  style={{ width: `${(item.views / maxDailyViews) * 100}%` }}
                />
              </span>
              <span className="text-right font-black">{item.views}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-black text-brand-navy">
          Monthly Page Views - {selectedYear}
        </p>
        <div className="mt-2 grid gap-1">
          {summary.monthlyPageViews.map((item) => (
            <div
              className="grid grid-cols-[34px_1fr_34px] items-center gap-2 text-[11px]"
              key={item.month}
            >
              <span className="font-bold text-muted-foreground">{item.month}</span>
              <span className="h-1.5 overflow-hidden rounded-full bg-border">
                <span
                  className="block h-full rounded-full bg-brand-gold"
                  style={{ width: `${(item.views / maxMonthlyViews) * 100}%` }}
                />
              </span>
              <span className="text-right font-black">{item.views}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-black text-brand-navy">
          Page Views by Page - {formatMonthLabel(selectedMonth)}
        </p>
        <div className="mt-2 grid max-h-40 gap-1.5 overflow-y-auto pr-1">
          {summary.topPages.length ? (
            summary.topPages.map((item) => (
              <div
                className="grid grid-cols-[minmax(0,1fr)_70px_34px] items-center gap-2 text-[11px]"
                key={item.path}
              >
                <span className="truncate font-bold text-muted-foreground">
                  {item.path}
                </span>
                <span className="h-1.5 overflow-hidden rounded-full bg-border">
                  <span
                    className="block h-full rounded-full bg-brand-blue"
                    style={{ width: `${(item.views / maxPageViews) * 100}%` }}
                  />
                </span>
                <span className="text-right font-black">{item.views}</span>
              </div>
            ))
          ) : (
            <p className="text-xs text-muted-foreground">
              No page views for this month yet.
            </p>
          )}
        </div>
      </div>

      <div>
        <p className="text-xs font-black text-brand-navy">Top Countries</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {summary.topCountries.length ? (
            summary.topCountries.map((item) => (
              <span
                className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-black text-brand-blue"
                key={item.country}
              >
                {item.country}: {item.views}
              </span>
            ))
          ) : (
            <span className="text-xs text-muted-foreground">
              No country data yet.
            </span>
          )}
        </div>
      </div>

      <p className="text-[11px] font-semibold text-muted-foreground">
        {lastUpdated
          ? `Updated ${lastUpdated.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit"
            })}`
          : "Loaded with the dashboard. Refresh manually or change filters."}
      </p>
    </div>
  );
}

async function refreshAnalytics(
  selectedMonth: string,
  selectedYear: string,
  setSummary: (summary: AnalyticsSummary) => void,
  setLastUpdated: (date: Date) => void,
  setIsLoading: (value: boolean) => void
) {
  setIsLoading(true);

  try {
    const params = new URLSearchParams({
      month: selectedMonth,
      year: selectedYear
    });
    const response = await fetch(`/api/analytics/summary?${params}`, {
      cache: "no-store"
    });

    if (!response.ok) {
      return;
    }

    setSummary((await response.json()) as AnalyticsSummary);
    setLastUpdated(new Date());
  } finally {
    setIsLoading(false);
  }
}

function formatMonthLabel(value: string) {
  const [year, month] = value.split("-").map(Number);

  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}
