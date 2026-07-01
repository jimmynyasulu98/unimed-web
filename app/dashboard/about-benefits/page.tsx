import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Eye,
  FileText,
  Headphones,
  Pencil,
  Plus,
  ShieldCheck,
  Stethoscope,
  TrendingUp
} from "lucide-react";
import { deleteAboutBenefitAction } from "@/app/dashboard/about-benefits/actions";
import { DeleteConfirmButton } from "@/components/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import {
  normalizeAboutBenefitIcon,
  type AboutBenefitIcon
} from "@/lib/about-benefit-icons";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "About Benefits | UNIMED CMS",
  description: "Manage the about page benefit cards.",
  robots: {
    index: false,
    follow: false
  }
};

const iconComponents: Record<AboutBenefitIcon, typeof Stethoscope> = {
  Activity,
  Banknote,
  Headphones,
  ShieldCheck,
  Stethoscope,
  TrendingUp
};

export default async function DashboardAboutBenefitsPage() {
  await requireDashboardUser();
  const benefits = await prisma.aboutBenefit.findMany({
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
      text: true,
      icon: true,
      sortOrder: true,
      published: true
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
            <Link href="/dashboard/about-benefits/new">
              <Plus className="h-4 w-4" />
              Add Benefit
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
                <h1 className="mt-2 text-3xl font-black">About Benefits</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Add, edit or remove the cards under &quot;Why Choose UNIMED Over
                  Other Schemes?&quot; on the public about page.
                </p>
              </div>
              <div className="rounded-md bg-secondary px-4 py-3 text-right">
                <p className="text-xs font-black uppercase text-muted-foreground">
                  Total
                </p>
                <p className="text-2xl font-black">{benefits.length}</p>
              </div>
            </div>

            <div className="mt-5 grid gap-3">
              {benefits.map((benefit) => {
                const icon = normalizeAboutBenefitIcon(benefit.icon);
                const Icon = iconComponents[icon];

                return (
                  <article
                    className="grid gap-4 rounded-md border bg-white p-4 lg:grid-cols-[1fr_auto]"
                    key={benefit.id}
                  >
                    <div className="grid gap-4 sm:grid-cols-[56px_1fr]">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-brand-blue">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded px-2.5 py-1 text-[11px] font-black ${
                              benefit.published
                                ? "bg-green-100 text-green-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {benefit.published ? "Published" : "Draft"}
                          </span>
                          <span className="text-xs font-semibold text-muted-foreground">
                            Sort {benefit.sortOrder}
                          </span>
                        </div>
                        <h2 className="mt-3 text-lg font-black leading-6">
                          {benefit.title}
                        </h2>
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-brand-ink">
                          {benefit.text}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <Button asChild size="sm" variant="gold">
                        <Link href={`/dashboard/about-benefits/${benefit.id}/edit`}>
                          <Pencil className="h-4 w-4" />
                          Edit
                        </Link>
                      </Button>
                      {benefit.published ? (
                        <Button asChild size="sm" variant="outline">
                          <Link href="/about">
                            <Eye className="h-4 w-4" />
                            View Public
                          </Link>
                        </Button>
                      ) : null}
                      <DeleteConfirmButton
                        action={deleteAboutBenefitAction}
                        id={benefit.id}
                        itemName={benefit.title}
                        title="Delete benefit?"
                      />
                    </div>
                  </article>
                );
              })}
            </div>

            {benefits.length === 0 ? (
              <div className="mt-6 rounded-md border bg-white p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <FileText className="h-7 w-7" />
                </div>
                <p className="mt-4 text-lg font-black">No benefits yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Add the first about page benefit card.
                </p>
                <Button asChild className="mt-5" variant="gold">
                  <Link href="/dashboard/about-benefits/new">
                    Add Benefit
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
