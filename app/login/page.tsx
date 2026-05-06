import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ShieldCheck, Stethoscope, Users } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Login | UNIMED CMS",
  description: "Secure login for the UNIMED content management dashboard.",
  robots: {
    index: false,
    follow: false
  }
};

const highlights = [
  {
    icon: ShieldCheck,
    title: "Protected CMS",
    text: "Manage schemes, announcements, providers and downloads securely."
  },
  {
    icon: Stethoscope,
    title: "Live Website Data",
    text: "Dashboard content connects directly to the UNIMED database."
  },
  {
    icon: Users,
    title: "Admin Access",
    text: "Sign in with an active UNIMED CMS user account."
  }
];

export default async function LoginPage() {
  const currentUser = await getCurrentUser();

  if (currentUser) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-[#f3f7fc] text-brand-navy">
      <div className="grid min-h-screen lg:grid-cols-[1fr_0.82fr]">
        <section className="relative hidden overflow-hidden bg-brand-navy px-10 py-10 text-white lg:block">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-20"
            style={{ backgroundImage: "url('/medical-hero-bg.png')" }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-brand-navy via-brand-blue/85 to-brand-navy" />
          <div className="relative z-10 flex h-full max-w-xl flex-col justify-between">
            <div>
              <Image
                alt="UNIMED logo"
                className="h-20 w-auto"
                height={96}
                priority
                src="/new_UnimaLogo.png"
                width={96}
              />
              <p className="mt-8 text-sm font-black uppercase tracking-[0.18em] text-brand-gold">
                UNIMED CMS
              </p>
              <h1 className="mt-4 text-4xl font-black leading-tight">
                Secure content management for the medical scheme website.
              </h1>
              <p className="mt-4 max-w-lg text-base leading-7 text-white/78">
                Sign in to update trusted information for members, universities,
                service providers and administrators.
              </p>
            </div>

            <div className="grid gap-3">
              {highlights.map(({ icon: Icon, text, title }) => (
                <div
                  className="grid grid-cols-[42px_1fr] gap-3 rounded-md border border-white/12 bg-white/8 p-3 backdrop-blur"
                  key={title}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-gold text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-black">{title}</p>
                    <p className="mt-0.5 text-xs leading-5 text-white/72">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-10">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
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
                Welcome Back
              </p>
              <h2 className="mt-3 text-3xl font-black">Sign in to dashboard</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Use your UNIMED CMS credentials to continue.
              </p>

              <div className="mt-7">
                <LoginForm />
              </div>
            </div>

            <p className="mt-5 text-center text-xs text-muted-foreground">
              Need access? Contact the system administrator.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
