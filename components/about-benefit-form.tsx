"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  Activity,
  ArrowLeft,
  Banknote,
  Headphones,
  Save,
  ShieldCheck,
  Stethoscope,
  TrendingUp
} from "lucide-react";
import {
  createAboutBenefitAction,
  updateAboutBenefitAction,
  type AboutBenefitFormState
} from "@/app/dashboard/about-benefits/actions";
import {
  ABOUT_BENEFIT_ICON_VALUES,
  type AboutBenefitIcon
} from "@/lib/about-benefit-icons";
import { Button } from "@/components/ui/button";

const initialState: AboutBenefitFormState = {
  values: {
    title: "",
    text: "",
    icon: "Stethoscope",
    sortOrder: "0",
    published: true
  }
};

const iconLabels: Record<AboutBenefitIcon, string> = {
  Activity: "Activity",
  Banknote: "Banknote",
  Headphones: "Headphones",
  ShieldCheck: "Shield check",
  Stethoscope: "Stethoscope",
  TrendingUp: "Trending up"
};

const iconComponents: Record<AboutBenefitIcon, typeof Stethoscope> = {
  Activity,
  Banknote,
  Headphones,
  ShieldCheck,
  Stethoscope,
  TrendingUp
};

export function AboutBenefitForm({
  initialValues,
  mode = "create"
}: {
  initialValues?: AboutBenefitFormState["values"];
  mode?: "create" | "edit";
}) {
  const initialFormState: AboutBenefitFormState = {
    values: {
      ...initialState.values,
      ...initialValues
    }
  };
  const [state, formAction, pending] = useActionState(
    mode === "edit" ? updateAboutBenefitAction : createAboutBenefitAction,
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

      <div className="grid gap-4 md:grid-cols-[1fr_160px]">
        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Title
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.title}
            name="title"
            placeholder="Lower Cost of Healthcare"
            required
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

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        Description
        <textarea
          className="min-h-32 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
          defaultValue={values.text}
          name="text"
          placeholder="Short description shown on the about page"
          required
        />
      </label>

      <div className="grid gap-3 rounded-md border bg-white p-4">
        <p className="text-sm font-bold text-brand-ink">Icon</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ABOUT_BENEFIT_ICON_VALUES.map((icon) => {
            const Icon = iconComponents[icon];

            return (
              <label
                className="flex items-center gap-3 rounded-md border px-3 py-2 text-sm font-bold text-brand-ink"
                key={icon}
              >
                <input
                  className="h-4 w-4 accent-brand-blue"
                  defaultChecked={values.icon === icon}
                  name="icon"
                  type="radio"
                  value={icon}
                />
                <Icon className="h-4 w-4 text-brand-blue" />
                {iconLabels[icon]}
              </label>
            );
          })}
        </div>
      </div>

      <div className="rounded-md border bg-secondary/45 p-4">
        <label className="inline-flex items-center gap-2 text-sm font-black text-brand-ink">
          <input
            className="h-4 w-4 accent-brand-blue"
            defaultChecked={values.published}
            name="published"
            type="checkbox"
          />
          Publish on about page
        </label>
      </div>

      <div className="flex flex-wrap justify-between gap-3">
        <Button asChild variant="outline">
          <Link href="/dashboard/about-benefits">
            <ArrowLeft className="h-4 w-4" />
            Back to Benefits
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
              : "Create Benefit"}
        </Button>
      </div>
    </form>
  );
}
