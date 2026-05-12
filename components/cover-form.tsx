"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  ArrowLeft,
  CircleHelp,
  ListPlus,
  Plus,
  Save,
  Trash2
} from "lucide-react";
import {
  createCoverAction,
  updateCoverAction,
  type CoverBenefitInput,
  type CoverFaqInput,
  type CoverFormState
} from "@/app/dashboard/schemes/actions";
import { Button } from "@/components/ui/button";

const benefitIcons = [
  ["", "No icon"],
  ["activity", "Activity"],
  ["baby", "Baby"],
  ["brain", "Brain"],
  ["building", "Building"],
  ["calendar-plus", "Calendar"],
  ["clipboard-check", "Clipboard Check"],
  ["clipboard-list", "Clipboard List"],
  ["ear", "Ear"],
  ["glasses", "Glasses"],
  ["heart-pulse", "Heart Pulse"],
  ["hospital", "Hospital"],
  ["pill", "Pill"],
  ["tooth", "Tooth"]
] as const;

const emptyBenefit: CoverBenefitInput = {
  category: "",
  details: "",
  icon: ""
};

const emptyFaq: CoverFaqInput = {
  question: "",
  answer: ""
};

const initialState: CoverFormState = {
  values: {
    title: "",
    audience: "",
    description: "",
    eligibilitySummary: "",
    waitingPeriod: "12 Months",
    annualLimit: "",
    hospitalCover: "Government, CHAM and Private Hospitals",
    eligibilityDetails: "",
    waitingPeriodDetails: "",
    noteTitle: "Note:",
    noteItems: "",
    schedulePdfUrl: "/downloads#covers-benefits-and-exclusions",
    sortOrder: "0",
    published: true,
    benefitRows: [emptyBenefit],
    faqs: [emptyFaq]
  }
};

export function CoverForm({
  initialValues,
  mode = "create"
}: {
  initialValues?: CoverFormState["values"];
  mode?: "create" | "edit";
}) {
  const initialFormState: CoverFormState = {
    values: {
      ...initialState.values,
      ...initialValues,
      benefitRows: initialValues?.benefitRows?.length
        ? initialValues.benefitRows
        : initialState.values.benefitRows,
      faqs: initialValues?.faqs?.length
        ? initialValues.faqs
        : initialState.values.faqs
    }
  };
  const [state, formAction, pending] = useActionState(
    mode === "edit" ? updateCoverAction : createCoverAction,
    initialFormState
  );
  const values = state.values;
  const [benefitRows, setBenefitRows] = useState(values.benefitRows);
  const [faqs, setFaqs] = useState(values.faqs);

  return (
    <form action={formAction} className="grid gap-6">
      {values.id ? <input name="id" type="hidden" value={values.id} /> : null}

      {state.error ? (
        <div
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          role="alert"
        >
          {state.error}
        </div>
      ) : null}

      <section className="grid gap-4 rounded-md border bg-white p-4">
        <h2 className="text-lg font-black text-brand-navy">Cover Details</h2>
        <div className="grid gap-4 md:grid-cols-[1fr_150px]">
          <label className="grid gap-2 text-sm font-bold text-brand-ink">
            Cover Title
            <input
              className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
              defaultValue={values.title}
              name="title"
              placeholder="Comprehensive Cover"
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
          Audience
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.audience}
            name="audience"
            placeholder="Staff and dependants"
            required
          />
        </label>

        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Description
          <textarea
            className="min-h-24 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.description}
            name="description"
            placeholder="Short description used on the home and schemes pages"
            required
          />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm font-bold text-brand-ink">
            Eligibility Summary
            <input
              className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
              defaultValue={values.eligibilitySummary}
              name="eligibilitySummary"
              placeholder="Shown in the top summary card"
            />
          </label>

          <label className="grid gap-2 text-sm font-bold text-brand-ink">
            Waiting Period
            <input
              className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
              defaultValue={values.waitingPeriod}
              name="waitingPeriod"
              placeholder="12 Months"
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm font-bold text-brand-ink">
            Annual Limit
            <input
              className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
              defaultValue={values.annualLimit}
              name="annualLimit"
              placeholder="Up to 100%"
            />
          </label>

          <label className="grid gap-2 text-sm font-bold text-brand-ink">
            Cover Type / Hospitals
            <input
              className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
              defaultValue={values.hospitalCover}
              name="hospitalCover"
              placeholder="Government, CHAM and Private Hospitals"
            />
          </label>
        </div>

        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Schedule PDF URL
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.schedulePdfUrl}
            name="schedulePdfUrl"
            placeholder="/downloads#covers-benefits-and-exclusions"
          />
        </label>
      </section>

      <section className="grid gap-4 rounded-md border bg-white p-4">
        <h2 className="text-lg font-black text-brand-navy">
          Eligibility, Waiting Period & Notes
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm font-bold text-brand-ink">
            Eligibility Details
            <textarea
              className="min-h-36 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
              defaultValue={values.eligibilityDetails}
              name="eligibilityDetails"
              placeholder="One eligibility point per line"
            />
          </label>

          <label className="grid gap-2 text-sm font-bold text-brand-ink">
            Waiting Period Details
            <textarea
              className="min-h-36 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
              defaultValue={values.waitingPeriodDetails}
              name="waitingPeriodDetails"
              placeholder="One waiting period point per line"
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-[220px_1fr]">
          <label className="grid gap-2 text-sm font-bold text-brand-ink">
            Note Title
            <input
              className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
              defaultValue={values.noteTitle}
              name="noteTitle"
              placeholder="Note:"
            />
          </label>

          <label className="grid gap-2 text-sm font-bold text-brand-ink">
            Note Items
            <textarea
              className="min-h-24 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
              defaultValue={values.noteItems}
              name="noteItems"
              placeholder="One note item per line"
            />
          </label>
        </div>
      </section>

      <section className="grid gap-4 rounded-md border bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-brand-navy">
              Benefit Rows
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Each benefit row becomes one row in the public benefits table.
            </p>
          </div>
          <Button
            onClick={() =>
              setBenefitRows((current) => [...current, { ...emptyBenefit }])
            }
            type="button"
            variant="outline"
          >
            <Plus className="h-4 w-4" />
            Add Benefit
          </Button>
        </div>

        <div className="grid gap-4">
          {benefitRows.map((benefit, index) => (
            <div className="rounded-md border bg-secondary/35 p-4" key={index}>
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="inline-flex items-center gap-2 text-sm font-black text-brand-navy">
                  <ListPlus className="h-4 w-4 text-brand-blue" />
                  Benefit {index + 1}
                </p>
                {benefitRows.length > 1 ? (
                  <Button
                    className="border-red-200 text-red-700 hover:bg-red-50"
                    onClick={() =>
                      setBenefitRows((current) =>
                        current.filter((_item, itemIndex) => itemIndex !== index)
                      )
                    }
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </Button>
                ) : null}
              </div>
              <div className="grid gap-4 md:grid-cols-[1fr_180px]">
                <label className="grid gap-2 text-sm font-bold text-brand-ink">
                  Benefit Category
                  <input
                    className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
                    defaultValue={benefit.category}
                    name="benefitCategory"
                    placeholder="External Hospitals"
                    required
                  />
                </label>

                <label className="grid gap-2 text-sm font-bold text-brand-ink">
                  Icon
                  <select
                    className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
                    defaultValue={benefit.icon}
                    name="benefitIcon"
                  >
                    {benefitIcons.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="mt-4 grid gap-2 text-sm font-bold text-brand-ink">
                Benefit Details
                <textarea
                  className="min-h-28 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
                  defaultValue={benefit.details}
                  name="benefitDetails"
                  placeholder="One benefit detail per line"
                  required
                />
              </label>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 rounded-md border bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-brand-navy">FAQs</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Optional questions shown below the benefit schedule.
            </p>
          </div>
          <Button
            onClick={() => setFaqs((current) => [...current, { ...emptyFaq }])}
            type="button"
            variant="outline"
          >
            <Plus className="h-4 w-4" />
            Add FAQ
          </Button>
        </div>

        <div className="grid gap-4">
          {faqs.map((faq, index) => (
            <div className="rounded-md border bg-secondary/35 p-4" key={index}>
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="inline-flex items-center gap-2 text-sm font-black text-brand-navy">
                  <CircleHelp className="h-4 w-4 text-brand-blue" />
                  FAQ {index + 1}
                </p>
                {faqs.length > 1 ? (
                  <Button
                    className="border-red-200 text-red-700 hover:bg-red-50"
                    onClick={() =>
                      setFaqs((current) =>
                        current.filter((_item, itemIndex) => itemIndex !== index)
                      )
                    }
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </Button>
                ) : null}
              </div>
              <label className="grid gap-2 text-sm font-bold text-brand-ink">
                Question
                <input
                  className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
                  defaultValue={faq.question}
                  name="faqQuestion"
                  placeholder="What is the waiting period?"
                />
              </label>
              <label className="mt-4 grid gap-2 text-sm font-bold text-brand-ink">
                Answer
                <textarea
                  className="min-h-24 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
                  defaultValue={faq.answer}
                  name="faqAnswer"
                  placeholder="Answer shown on the public page"
                />
              </label>
            </div>
          ))}
        </div>
      </section>

      <div className="rounded-md border bg-white p-4">
        <label className="inline-flex items-center gap-2 text-sm font-black text-brand-ink">
          <input
            className="h-4 w-4 accent-brand-blue"
            defaultChecked={values.published}
            name="published"
            type="checkbox"
          />
          Publish on website
        </label>
      </div>

      <div className="flex flex-wrap justify-between gap-3">
        <Button asChild variant="outline">
          <Link href="/dashboard/schemes">
            <ArrowLeft className="h-4 w-4" />
            Back to Covers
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
              : "Create Cover"}
        </Button>
      </div>
    </form>
  );
}
