import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Financial Years | UNIMED CMS",
  description: "Manage UNIMED benefit financial years.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardFinancialYearsPage() {
  await requireDashboardUser();
  const financialYears = await prisma.financialYear.findMany({
    orderBy: [
      {
        startsAt: "desc"
      },
      {
        endsAt: "desc"
      },
      {
        sortOrder: "desc"
      }
    ],
    select: {
      id: true,
      label: true,
      slug: true,
      startsAt: true,
      endsAt: true,
      sortOrder: true,
      published: true,
      _count: {
        select: {
          benefitRows: true
        }
      }
    }
  });
  const latestPublishedId =
    financialYears.find((financialYear) => financialYear.published)?.id || null;

  return (
    <div className="min-h-screen bg-[#f6f9fd] px-5 py-8 text-brand-navy">
      <main className="mx-auto grid max-w-5xl gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="outline">
            <Link href="/dashboard/schemes">
              <ArrowLeft className="h-4 w-4" />
              Back to Covers
            </Link>
          </Button>
          <Button asChild variant="gold">
            <Link href="/dashboard/financial-years/new">
              <Plus className="h-4 w-4" />
              Add Financial Year
            </Link>
          </Button>
        </div>

        <Card className="shadow-soft">
          <CardContent className="p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
                  UNIMED CMS
                </p>
                <h1 className="mt-2 text-3xl font-black">Financial Years</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Manage the financial year label used by cover benefit pages,
                  such as Benefits (2026 - 2027).
                </p>
              </div>
              <div className="rounded-md bg-secondary px-4 py-3 text-right">
                <p className="text-xs font-black uppercase text-muted-foreground">
                  Total
                </p>
                <p className="text-2xl font-black">{financialYears.length}</p>
              </div>
            </div>

            <div className="mt-5 grid gap-3">
              {financialYears.map((financialYear) => (
                <article
                  className="grid gap-4 rounded-md border bg-white p-4 md:grid-cols-[1fr_auto]"
                  key={financialYear.id}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded px-2.5 py-1 text-[11px] font-black ${
                          financialYear.published
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {financialYear.published ? "Published" : "Draft"}
                      </span>
                      {financialYear.id === latestPublishedId ? (
                        <span className="rounded bg-brand-gold/15 px-2.5 py-1 text-[11px] font-black text-brand-gold">
                          Active on cover pages
                        </span>
                      ) : null}
                      <span className="rounded border px-2.5 py-1 text-[11px] font-black text-brand-navy">
                        Sort {financialYear.sortOrder}
                      </span>
                    </div>
                    <h2 className="mt-3 text-lg font-black leading-6">
                      {financialYear.label}
                    </h2>
                    <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-semibold text-brand-ink">
                      <CalendarDays className="h-4 w-4 text-brand-blue" />
                      {formatDate(financialYear.startsAt)} to{" "}
                      {formatDate(financialYear.endsAt)}
                    </p>
                    <p className="mt-2 text-xs font-semibold text-muted-foreground">
                      {financialYear._count.benefitRows} benefit rows linked
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 md:justify-end">
                    <Button asChild size="sm" variant="gold">
                      <Link href={`/dashboard/financial-years/${financialYear.id}/edit`}>
                        <Pencil className="h-4 w-4" />
                        Edit
                      </Link>
                    </Button>
                  </div>
                </article>
              ))}
            </div>

            {financialYears.length === 0 ? (
              <div className="mt-6 rounded-md border bg-white p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <CalendarDays className="h-7 w-7" />
                </div>
                <p className="mt-4 text-lg font-black">
                  No financial years yet
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Add a financial year to control cover benefit labels.
                </p>
                <Button asChild className="mt-5" variant="gold">
                  <Link href="/dashboard/financial-years/new">
                    Add Financial Year
                  </Link>
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC"
  }).format(date);
}
