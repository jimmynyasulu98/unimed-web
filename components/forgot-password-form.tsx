"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, Mail, Send } from "lucide-react";
import {
  forgotPasswordAction,
  type ForgotPasswordState
} from "@/app/forgot-password/actions";
import { Button } from "@/components/ui/button";

const initialState: ForgotPasswordState = {
  email: ""
};

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(
    forgotPasswordAction,
    initialState
  );

  if (state.status === "success") {
    return (
      <div className="grid gap-5">
        <div
          className="rounded-md border border-green-200 bg-green-50 px-4 py-4 text-sm font-semibold leading-6 text-green-800"
          role="status"
        >
          {state.message}
        </div>
        <Button asChild className="h-11" variant="outline">
          <Link href="/login">
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
        </Button>
      </div>
    );
  }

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

      <Button className="mt-2 h-11" disabled={pending} type="submit" variant="gold">
        <Send className="h-4 w-4" />
        {pending ? "Sending reset link..." : "Send Reset Link"}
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
