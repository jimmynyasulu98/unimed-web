"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || shouldSkip(pathname)) {
      return;
    }

    sendPageView(pathname);
  }, [pathname]);

  return null;
}

function sendPageView(path: string) {
  const body = JSON.stringify({ path });

  fetch("/api/analytics/page-view", {
    body,
    cache: "no-store",
    credentials: "same-origin",
    headers: {
      "content-type": "application/json"
    },
    keepalive: true,
    method: "POST"
  }).catch((error) => {
    if (process.env.NODE_ENV === "development") {
      console.warn("UNIMED analytics request failed", error);
    }
  });
}

function shouldSkip(path: string) {
  return (
    path.startsWith("/api") ||
    path.startsWith("/dashboard") ||
    path.startsWith("/login") ||
    path.startsWith("/_next")
  );
}
