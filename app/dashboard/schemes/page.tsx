import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Eye,
  Pencil,
  Plus,
  ShieldCheck
} from "lucide-react";
import { deleteCoverAction } from "@/app/dashboard/schemes/actions";
import { DeleteConfirmButton } from "@/components/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Schemes / Covers | UNIMED CMS",
  description: "Manage UNIMED schemes and covers.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardSchemesPage() {
  await requireDashboardUser();
  const covers = await prisma.cover.findMany({
    orderBy: [
      {
        sortOrder: "asc"
      },
      {
        title: "asc"
      }
    ],
    select: {
      id: true,
      title: true,
      slug: true,
      audience: true,
      description: true,
      annualLimit: true,
      waitingPeriod: true,
      hospitalCover: true,
      sortOrder: true,
      published: true,
      updatedAt: true,
      _count: {
        select: {
          benefitRows: true,
          faqs: true,
          universities: true
        }
      }
    }
  });

  return (
    <div className="min-h-screen bg-[#f6f9fd] px-5 py-8 text-brand-navy">
      <main className="mx-auto grid max-w-6xl gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="outline">
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/dashboard/financial-years">
                <CalendarDays className="h-4 w-4" />
                Financial Years
              </Link>
            </Button>
            <Button asChild variant="gold">
              <Link href="/dashboard/schemes/new">
                <Plus className="h-4 w-4" />
                Add Cover
              </Link>
            </Button>
          </div>
        </div>

        <Card className="shadow-soft">
          <CardContent className="p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
                  UNIMED CMS
                </p>
                <h1 className="mt-2 text-3xl font-black">Schemes / Covers</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Add and edit cover options, eligibility notes, waiting periods,
                  benefit categories, benefit details and FAQs.
                </p>
              </div>
              <div className="rounded-md bg-secondary px-4 py-3 text-right">
                <p className="text-xs font-black uppercase text-muted-foreground">
                  Total
                </p>
                <p className="text-2xl font-black">{covers.length}</p>
              </div>
            </div>

            <div className="mt-5 grid gap-3">
              {covers.map((cover) => (
                <article
                  className="grid gap-4 rounded-md border bg-white p-4 xl:grid-cols-[1fr_auto]"
                  key={cover.id}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-secondary px-2.5 py-1 text-[11px] font-black text-brand-blue">
                        Sort {cover.sortOrder}
                      </span>
                      <span
                        className={`rounded px-2.5 py-1 text-[11px] font-black ${
                          cover.published
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {cover.published ? "Published" : "Draft"}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">
                        {cover._count.benefitRows} benefits · {cover._count.faqs} FAQs
                      </span>
                    </div>
                    <h2 className="mt-3 text-lg font-black leading-6">
                      {cover.title}
                    </h2>
                    <p className="mt-1 text-sm font-bold text-brand-blue">
                      {cover.audience}
                    </p>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-brand-ink">
                      {cover.description}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-black text-brand-ink">
                      {cover.waitingPeriod ? (
                        <span className="rounded-full bg-secondary px-2.5 py-1">
                          Waiting: {cover.waitingPeriod}
                        </span>
                      ) : null}
                      {cover.annualLimit ? (
                        <span className="rounded-full bg-secondary px-2.5 py-1">
                          Limit: {cover.annualLimit}
                        </span>
                      ) : null}
                      {cover.hospitalCover ? (
                        <span className="rounded-full bg-secondary px-2.5 py-1">
                          {cover.hospitalCover}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                    <Button asChild size="sm" variant="gold">
                      <Link href={`/dashboard/schemes/${cover.id}/edit`}>
                        <Pencil className="h-4 w-4" />
                        Edit
                      </Link>
                    </Button>
                    {cover.published ? (
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/schemes/${cover.slug}`}>
                          <Eye className="h-4 w-4" />
                          View
                        </Link>
                      </Button>
                    ) : null}
                    <DeleteConfirmButton
                      action={deleteCoverAction}
                      id={cover.id}
                      itemName={cover.title}
                      title="Delete cover?"
                    />
                  </div>
                </article>
              ))}
            </div>

            {covers.length === 0 ? (
              <div className="mt-6 rounded-md border bg-white p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                <p className="mt-4 text-lg font-black">No covers yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Add the first scheme or cover for the website.
                </p>
                <Button asChild className="mt-5" variant="gold">
                  <Link href="/dashboard/schemes/new">
                    Add Cover
                    <ArrowRight className="h-4 w-4" />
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
