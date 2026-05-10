"use client";

import { useActionState } from "react";
import { LockKeyhole, Save } from "lucide-react";
import {
  changePasswordAction,
  type ChangePasswordState
} from "@/app/dashboard/change-password/actions";
import { Button } from "@/components/ui/button";

const initialState: ChangePasswordState = {};

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(
    changePasswordAction,
    initialState
  );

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

      {state.status === "success" ? (
        <div
          className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-800"
          role="status"
        >
          {state.message}
        </div>
      ) : null}

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        Current Password
        <span className="relative">
          <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            autoComplete="current-password"
            className="h-11 w-full rounded-md border bg-white pl-10 pr-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            name="currentPassword"
            required
            type="password"
          />
        </span>
      </label>

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        New Password
        <span className="relative">
          <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            autoComplete="new-password"
            className="h-11 w-full rounded-md border bg-white pl-10 pr-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            name="password"
            required
            type="password"
          />
        </span>
      </label>

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        Confirm New Password
        <span className="relative">
          <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            autoComplete="new-password"
            className="h-11 w-full rounded-md border bg-white pl-10 pr-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            name="confirmPassword"
            required
            type="password"
          />
        </span>
      </label>

      <Button className="mt-2 h-11" disabled={pending} type="submit" variant="gold">
        <Save className="h-4 w-4" />
        {pending ? "Changing password..." : "Change Password"}
      </Button>
    </form>
  );
}
