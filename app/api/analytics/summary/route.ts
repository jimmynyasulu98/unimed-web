import { NextResponse } from "next/server";
import { getAnalyticsSummary } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const summary = await getAnalyticsSummary({
    month: url.searchParams.get("month"),
    year: url.searchParams.get("year")
  });

  return NextResponse.json(summary, {
    headers: {
      "cache-control": "no-store"
    }
  });
}
