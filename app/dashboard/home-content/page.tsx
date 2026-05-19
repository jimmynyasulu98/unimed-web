import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Eye, Home } from "lucide-react";
import { HomeContentForm } from "@/components/home-content-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import {
  defaultHomeUniversities,
  normalizeHomeContent
} from "@/lib/home-content";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Home Content | UNIMED CMS",
  description: "Manage home page universities, director remark, departments and FAQs.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardHomeContentPage() {
  await requireDashboardUser();
  const [contentRecord, universityRecords] = await Promise.all([
    prisma.homeContent.findUnique({
      where: {
        key: "home"
      }
    }),
    prisma.university.findMany({
      where: {
        active: true
      },
      orderBy: {
        createdAt: "asc"
      },
      select: {
        abbreviation: true,
        id: true,
        logoUrl: true,
        name: true
      }
    })
  ]);
  const content = normalizeHomeContent(contentRecord);
  const universityOrder = ["UNIMA", "LUANAR", "MUBAS", "KUHeS"];
  const universities = universityRecords
    .sort((first, second) => {
      const firstIndex = universityOrder.indexOf(first.abbreviation);
      const secondIndex = universityOrder.indexOf(second.abbreviation);

      return (
        (firstIndex === -1 ? universityOrder.length : firstIndex) -
        (secondIndex === -1 ? universityOrder.length : secondIndex)
      );
    })
    .map((university) => ({
      abbr: university.abbreviation,
      id: university.id,
      logo: university.logoUrl || "",
      name: university.name
    }));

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
          <Button asChild variant="outline">
            <Link href="/">
              <Eye className="h-4 w-4" />
              View Home Page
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
                <h1 className="mt-2 text-3xl font-black">Home Content</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Edit the university icons, director image and remark,
                  department photos and content, and home page FAQs.
                </p>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-md bg-secondary text-brand-blue">
                <Home className="h-7 w-7" />
              </div>
            </div>

            {universities.length === 0 ? (
              <div className="mt-5 rounded-md border bg-secondary/45 p-4 text-sm font-semibold text-brand-ink">
                No university records were found in the database. The public home
                page will still use its built-in default universities.
              </div>
            ) : null}

            <div className="mt-5">
              <HomeContentForm
                initialValues={{
                  departments: content.departments,
                  directorImageUrl: content.director.imageUrl,
                  directorName: content.director.name,
                  directorRemark: content.director.remark,
                  directorRole: content.director.role,
                  directorTitle: content.director.title,
                  faqs: content.faqs,
                  universities:
                    universities.length > 0
                      ? universities
                      : defaultHomeUniversities.map((university, index) => ({
                          abbr: university.abbr,
                          id: `default-${index}`,
                          logo: university.logo || "",
                          name: university.name
                        }))
                }}
              />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
