import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { ChangePasswordForm } from "@/components/change-password-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Change Password | UNIMED CMS",
  description: "Change your UNIMED CMS account password.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function ChangePasswordPage() {
  const user = await requireDashboardUser();

  return (
    <div className="min-h-screen bg-[#f6f9fd] px-5 py-8 text-brand-navy">
      <main className="mx-auto max-w-xl">
        <Button asChild className="mb-5" variant="outline">
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>

        <Card className="shadow-soft">
          <CardContent className="p-6 md:p-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue text-white">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <p className="mt-5 text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
              Account Security
            </p>
            <h1 className="mt-3 text-3xl font-black">Change password</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Signed in as {user.email}. Choose a strong password with at least
              eight characters, one uppercase letter, one lowercase letter and
              one number.
            </p>

            <div className="mt-7">
              <ChangePasswordForm />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
