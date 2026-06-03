"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, LockKeyhole, Save } from "lucide-react";
import {
  resetPasswordAction,
  type ResetPasswordState
} from "@/app/reset-password/actions";
import { Button } from "@/components/ui/button";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(resetPasswordAction, {
    token
  } satisfies ResetPasswordState);

  if (state.status === "success") {
    return (
      <div className="grid gap-5">
        <div
          className="rounded-md border border-green-200 bg-green-50 px-4 py-4 text-sm font-semibold leading-6 text-green-800"
          role="status"
        >
          {state.message}
        </div>
        <Button asChild className="h-11" variant="gold">
          <Link href="/login">Go to Login</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="grid gap-4">
      <input name="token" type="hidden" value={state.token || token} />

      {state.error ? (
        <div
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          role="alert"
        >
          {state.error}
        </div>
      ) : null}

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        New Password
        <span className="relative">
          <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            autoComplete="new-password"
            className="h-11 w-full rounded-md border bg-white pl-10 pr-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            name="password"
            placeholder="Enter a new password"
            required
            type="password"
          />
        </span>
      </label>

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        Confirm Password
        <span className="relative">
          <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            autoComplete="new-password"
            className="h-11 w-full rounded-md border bg-white pl-10 pr-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            name="confirmPassword"
            placeholder="Confirm the new password"
            required
            type="password"
          />
        </span>
      </label>

      <Button className="mt-2 h-11" disabled={pending} type="submit" variant="gold">
        <Save className="h-4 w-4" />
        {pending ? "Resetting password..." : "Reset Password"}
      </Button>

      <Link
        className="inline-flex items-center justify-center gap-2 text-sm font-black text-brand-blue hover:text-brand-gold"
        href="/login"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to login
      </Link>
    </form>
  );
}
