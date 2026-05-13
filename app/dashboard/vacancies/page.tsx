import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  Download,
  Eye,
  MapPin,
  Pencil,
  Plus
} from "lucide-react";
import { deleteVacancyAction } from "@/app/dashboard/vacancies/actions";
import { DeleteConfirmButton } from "@/components/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { closeExpiredVacancies } from "@/lib/vacancies";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Vacancies | UNIMED CMS",
  description: "Manage UNIMED website vacancies.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardVacanciesPage() {
  await requireDashboardUser();
  await closeExpiredVacancies();

  const vacancies = await prisma.vacancy.findMany({
    orderBy: [
      {
        status: "asc"
      },
      {
        publishedAt: "desc"
      },
      {
        createdAt: "desc"
      }
    ],
    select: {
      id: true,
      title: true,
      slug: true,
      summary: true,
      department: true,
      location: true,
      employmentType: true,
      applicationUrl: true,
      documentUrl: true,
      closingDate: true,
      publishedAt: true,
      status: true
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
          <Button asChild variant="gold">
            <Link href="/dashboard/vacancies/new">
              <Plus className="h-4 w-4" />
              Add Vacancy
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
                <h1 className="mt-2 text-3xl font-black">Vacancies</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Add, edit or remove recruitment notices shown on the public
                  vacancies page.
                </p>
              </div>
              <div className="rounded-md bg-secondary px-4 py-3 text-right">
                <p className="text-xs font-black uppercase text-muted-foreground">
                  Total
                </p>
                <p className="text-2xl font-black">{vacancies.length}</p>
              </div>
            </div>

            <div className="mt-5 grid gap-3">
              {vacancies.map((vacancy) => (
                <article
                  className="grid gap-4 rounded-md border bg-white p-4 xl:grid-cols-[1fr_auto]"
                  key={vacancy.id}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded px-2.5 py-1 text-[11px] font-black ${statusClass(vacancy.status)}`}>
                        {mapVacancyStatus(vacancy.status)}
                      </span>
                      {vacancy.department ? (
                        <span className="inline-flex items-center gap-1 rounded bg-secondary px-2.5 py-1 text-[11px] font-black text-brand-blue">
                          <BriefcaseBusiness className="h-3.5 w-3.5" />
                          {vacancy.department}
                        </span>
                      ) : null}
                      {vacancy.location ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5" />
                          {vacancy.location}
                        </span>
                      ) : null}
                      {vacancy.closingDate ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                          <CalendarDays className="h-3.5 w-3.5" />
                          Closes {formatDate(vacancy.closingDate)}
                        </span>
                      ) : null}
                    </div>
                    <h2 className="mt-3 text-lg font-black leading-6">
                      {vacancy.title}
                    </h2>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-brand-ink">
                      {vacancy.summary}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs font-semibold text-muted-foreground">
                      {vacancy.employmentType ? <span>{vacancy.employmentType}</span> : null}
                      {vacancy.publishedAt ? (
                        <span>Published {formatDate(vacancy.publishedAt)}</span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                    <Button asChild size="sm" variant="gold">
                      <Link href={`/dashboard/vacancies/${vacancy.id}/edit`}>
                        <Pencil className="h-4 w-4" />
                        Edit
                      </Link>
                    </Button>
                    {vacancy.status === "OPEN" ? (
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/vacancies#${vacancy.slug}`}>
                          <Eye className="h-4 w-4" />
                          Test
                        </Link>
                      </Button>
                    ) : null}
                    {vacancy.documentUrl ? (
                      <Button asChild size="sm" variant="outline">
                        <Link href={vacancy.documentUrl}>
                          <Download className="h-4 w-4" />
                          Notice
                        </Link>
                      </Button>
                    ) : null}
                    <DeleteConfirmButton
                      action={deleteVacancyAction}
                      id={vacancy.id}
                      itemName={vacancy.title}
                      title="Delete vacancy?"
                    />
                  </div>
                </article>
              ))}
            </div>

            {vacancies.length === 0 ? (
              <div className="mt-6 rounded-md border bg-white p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <BriefcaseBusiness className="h-7 w-7" />
                </div>
                <p className="mt-4 text-lg font-black">No vacancies yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Add the first recruitment notice for the website.
                </p>
                <Button asChild className="mt-5" variant="gold">
                  <Link href="/dashboard/vacancies/new">
                    Add Vacancy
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

function mapVacancyStatus(value: string) {
  const statuses: Record<string, string> = {
    DRAFT: "Draft",
    OPEN: "Open",
    CLOSED: "Closed",
    CANCELLED: "Cancelled"
  };

  return statuses[value] || "Draft";
}

function statusClass(value: string) {
  const statuses: Record<string, string> = {
    DRAFT: "bg-slate-100 text-slate-600",
    OPEN: "bg-green-100 text-green-700",
    CLOSED: "bg-blue-100 text-brand-blue",
    CANCELLED: "bg-red-100 text-red-700"
  };

  return statuses[value] || statuses.DRAFT;
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC"
  }).format(date);
}
