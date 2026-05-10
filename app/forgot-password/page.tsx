import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ForgotPasswordForm } from "@/components/forgot-password-form";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Forgot Password | UNIMED CMS",
  description: "Request a secure UNIMED CMS password reset link.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function ForgotPasswordPage() {
  const currentUser = await getCurrentUser();

  if (currentUser) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-[#f3f7fc] text-brand-navy">
      <section className="flex min-h-screen items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3">
            <Image
              alt="UNIMED logo"
              className="h-14 w-auto"
              height={72}
              priority
              src="/new_UnimaLogo.png"
              width={72}
            />
            <div>
              <p className="text-xl font-black">UNIMED CMS</p>
              <p className="text-xs font-bold uppercase text-muted-foreground">
                University of Malawi Medical Scheme
              </p>
            </div>
          </div>

          <div className="rounded-md border bg-white p-6 shadow-soft md:p-8">
            <p className="text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
              Password Help
            </p>
            <h1 className="mt-3 text-3xl font-black">Reset your password</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Enter your CMS email address and we will send a secure reset link
              if the account is active.
            </p>

            <div className="mt-7">
              <ForgotPasswordForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
