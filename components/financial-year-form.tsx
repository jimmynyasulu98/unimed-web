"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, CalendarDays, Save } from "lucide-react";
import {
  createFinancialYearAction,
  updateFinancialYearAction,
  type FinancialYearFormState
} from "@/app/dashboard/financial-years/actions";
import { Button } from "@/components/ui/button";

const currentYear = new Date().getFullYear();
const initialState: FinancialYearFormState = {
  values: {
    label: `${currentYear} - ${currentYear + 1}`,
    startsAt: `${currentYear}-07-01`,
    endsAt: `${currentYear + 1}-06-30`,
    sortOrder: "0",
    published: true
  }
};

export function FinancialYearForm({
  initialValues,
  mode = "create"
}: {
  initialValues?: FinancialYearFormState["values"];
  mode?: "create" | "edit";
}) {
  const initialFormState: FinancialYearFormState = {
    values: {
      ...initialState.values,
      ...initialValues
    }
  };
  const [state, formAction, pending] = useActionState(
    mode === "edit" ? updateFinancialYearAction : createFinancialYearAction,
    initialFormState
  );
  const values = state.values;

  return (
    <form action={formAction} className="grid gap-5">
      {values.id ? <input name="id" type="hidden" value={values.id} /> : null}

      {state.error ? (
        <div
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          role="alert"
        >
          {state.error}
        </div>
      ) : null}

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        Financial Year Label
        <input
          className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
          defaultValue={values.label}
          name="label"
          placeholder="2026 - 2027"
          required
        />
      </label>

      <div className="grid gap-4 md:grid-cols-[1fr_1fr_140px]">
        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          <span className="inline-flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-brand-blue" />
            Start Date
          </span>
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.startsAt}
            name="startsAt"
            required
            type="date"
          />
        </label>

        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          <span className="inline-flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-brand-blue" />
            End Date
          </span>
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.endsAt}
            name="endsAt"
            required
            type="date"
          />
        </label>

        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Sort Order
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.sortOrder}
            min="0"
            name="sortOrder"
            type="number"
          />
        </label>
      </div>

      <div className="rounded-md border bg-secondary/45 p-4">
        <label className="inline-flex items-center gap-2 text-sm font-black text-brand-ink">
          <input
            className="h-4 w-4 accent-brand-blue"
            defaultChecked={values.published}
            name="published"
            type="checkbox"
          />
          Published and available for cover benefits
        </label>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          The latest published financial year by start date is used on public
          cover detail pages.
        </p>
      </div>

      <div className="flex flex-wrap justify-between gap-3">
        <Button asChild variant="outline">
          <Link href="/dashboard/financial-years">
            <ArrowLeft className="h-4 w-4" />
            Back to Financial Years
          </Link>
        </Button>
        <Button disabled={pending} type="submit" variant="gold">
          <Save className="h-4 w-4" />
          {pending
            ? mode === "edit"
              ? "Saving..."
              : "Creating..."
            : mode === "edit"
              ? "Save Changes"
              : "Create Financial Year"}
        </Button>
      </div>
    </form>
  );
}
