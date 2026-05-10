"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Mail, LockKeyhole, LogIn } from "lucide-react";
import { loginAction, type LoginState } from "@/app/login/actions";
import { Button } from "@/components/ui/button";

const initialState: LoginState = {
  email: ""
};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="grid gap-4">
      {state.error ? (
        <div
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          role="alert"
        >
          {state.error}
        </div>
      ) : null}

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        Email Address
        <span className="relative">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            autoComplete="email"
            className="h-11 w-full rounded-md border bg-white pl-10 pr-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={state.email}
            name="email"
            placeholder="admin@unimed.mw"
            required
            type="email"
          />
        </span>
      </label>

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        <span className="flex items-center justify-between gap-3">
          Password
          <Link
            className="text-xs font-black text-brand-blue hover:text-brand-gold"
            href="/forgot-password"
          >
            Forgot password?
          </Link>
        </span>
        <span className="relative">
          <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            autoComplete="current-password"
            className="h-11 w-full rounded-md border bg-white pl-10 pr-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            name="password"
            placeholder="Enter your password"
            required
            type="password"
          />
        </span>
      </label>

      <Button className="mt-2 h-11" disabled={pending} type="submit" variant="gold">
        <LogIn className="h-4 w-4" />
        {pending ? "Signing in..." : "Sign In"}
      </Button>
    </form>
  );
}
