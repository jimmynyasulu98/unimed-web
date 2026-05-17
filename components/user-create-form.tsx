"use client";

import { useActionState } from "react";
import { UserPlus } from "lucide-react";
import {
  createDashboardUserAction,
  type CreateUserState
} from "@/app/dashboard/users/actions";
import { Button } from "@/components/ui/button";

const initialState: CreateUserState = {
  values: {
    name: "",
    email: "",
    role: "EDITOR",
    status: "ACTIVE"
  }
};

export function UserCreateForm() {
  const [state, formAction, pending] = useActionState(
    createDashboardUserAction,
    initialState
  );

  return (
    <form action={formAction} className="grid gap-3">
      {state.error ? (
        <div
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          role="alert"
        >
          {state.error}
        </div>
      ) : null}
      {state.message ? (
        <div
          className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700"
          role="status"
        >
          {state.message}
        </div>
      ) : null}

      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-bold text-brand-ink">
          Name
          <input
            className="h-11 rounded-md border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            defaultValue={state.values.name}
            maxLength={120}
            name="name"
            placeholder="Jane Doe"
            type="text"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-bold text-brand-ink">
          Email
          <input
            autoComplete="email"
            className="h-11 rounded-md border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            defaultValue={state.values.email}
            maxLength={160}
            name="email"
            placeholder="user@unimed.mw"
            required
            type="email"
          />
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <label className="grid gap-1.5 text-sm font-bold text-brand-ink">
          Role
          <select
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            defaultValue={state.values.role}
            name="role"
          >
            <option value="EDITOR">Editor</option>
            <option value="ACCOUNTING">Accounting</option>
            <option value="ADMIN">Admin</option>
            <option value="USER">User</option>
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-bold text-brand-ink">
          Status
          <select
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            defaultValue={state.values.status}
            name="status"
          >
            <option value="ACTIVE">Active</option>
            <option value="DISABLED">Disabled</option>
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-bold text-brand-ink">
          Password
          <input
            autoComplete="new-password"
            className="h-11 rounded-md border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            name="password"
            placeholder="Temporary password"
            required
            type="password"
          />
        </label>
      </div>

      <Button className="w-fit" disabled={pending} type="submit" variant="gold">
        <UserPlus className="h-4 w-4" />
        {pending ? "Adding..." : "Add User"}
      </Button>
    </form>
  );
}
