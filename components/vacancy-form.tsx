"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  LinkIcon,
  MapPin,
  Save,
  Upload
} from "lucide-react";
import {
  createVacancyAction,
  updateVacancyAction,
  type VacancyFormState
} from "@/app/dashboard/vacancies/actions";
import { Button } from "@/components/ui/button";

const initialState: VacancyFormState = {
  values: {
    title: "",
    summary: "",
    description: "",
    department: "",
    location: "",
    employmentType: "",
    applicationUrl: "",
    documentUrl: "",
    closingDate: "",
    publishedAt: "",
    status: "DRAFT"
  }
};

export function VacancyForm({
  initialValues,
  mode = "create"
}: {
  initialValues?: VacancyFormState["values"];
  mode?: "create" | "edit";
}) {
  const initialFormState: VacancyFormState = {
    values: {
      ...initialState.values,
      ...initialValues
    }
  };
  const [state, formAction, pending] = useActionState(
    mode === "edit" ? updateVacancyAction : createVacancyAction,
    initialFormState
  );
  const values = state.values;
  const [noticeSource, setNoticeSource] = useState<"link" | "upload">("link");

  return (
    <form action={formAction} className="grid gap-5">
      {values.id ? <input name="id" type="hidden" value={values.id} /> : null}
      <input name="existingDocumentUrl" type="hidden" value={values.documentUrl} />

      {state.error ? (
        <div
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          role="alert"
        >
          {state.error}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-[1fr_200px]">
        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Vacancy Title
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.title}
            name="title"
            placeholder="Finance Officer"
            required
          />
        </label>

        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Status
          <select
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.status}
            name="status"
            required
          >
            <option value="DRAFT">Draft</option>
            <option value="OPEN">Open</option>
            <option value="CLOSED">Closed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </label>
      </div>

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        Summary
        <textarea
          className="min-h-24 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
          defaultValue={values.summary}
          name="summary"
          placeholder="Brief summary shown in the vacancy list"
          required
        />
      </label>

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        Full Description
        <textarea
          className="min-h-36 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
          defaultValue={values.description}
          name="description"
          placeholder="Responsibilities, requirements, application instructions..."
        />
      </label>

      <div className="grid gap-4 md:grid-cols-3">
        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          <span className="inline-flex items-center gap-2">
            <BriefcaseBusiness className="h-4 w-4 text-brand-blue" />
            Department
          </span>
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.department}
            name="department"
            placeholder="Administration"
          />
        </label>

        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          <span className="inline-flex items-center gap-2">
            <MapPin className="h-4 w-4 text-brand-blue" />
            Location
          </span>
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.location}
            name="location"
            placeholder="Zomba"
          />
        </label>

        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Employment Type
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.employmentType}
            name="employmentType"
            placeholder="Full-time"
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          <span className="inline-flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-brand-blue" />
            Closing Date
          </span>
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.closingDate}
            name="closingDate"
            type="date"
          />
        </label>

        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Published Date
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.publishedAt}
            name="publishedAt"
            type="date"
          />
        </label>
      </div>

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        Application URL
        <input
          className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
          defaultValue={values.applicationUrl}
          name="applicationUrl"
          placeholder="/contact or https://..."
        />
      </label>

      <div className="grid gap-3 rounded-md border bg-white p-4 text-sm font-bold text-brand-ink">
        <span className="inline-flex items-center gap-2">
          <FileText className="h-4 w-4 text-brand-blue" />
          Vacancy Notice
        </span>
        <div className="flex flex-wrap gap-3 text-xs font-black">
          <label className="inline-flex items-center gap-2">
            <input
              checked={noticeSource === "link"}
              className="h-4 w-4 accent-brand-blue"
              name="noticeSource"
              onChange={() => setNoticeSource("link")}
              type="radio"
              value="link"
            />
            <LinkIcon className="h-3.5 w-3.5" />
            Add link
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              checked={noticeSource === "upload"}
              className="h-4 w-4 accent-brand-blue"
              name="noticeSource"
              onChange={() => setNoticeSource("upload")}
              type="radio"
              value="upload"
            />
            <Upload className="h-3.5 w-3.5" />
            Upload file
          </label>
        </div>
        {noticeSource === "link" ? (
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.documentUrl}
            name="documentUrl"
            placeholder="/uploads/documents/vacancy-notice.pdf or https://..."
          />
        ) : (
          <input
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
            className="rounded-md border bg-white px-3 py-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-brand-blue file:px-3 file:py-2 file:text-sm file:font-bold file:text-white"
            name="noticeFile"
            type="file"
          />
        )}
      </div>

      <div className="flex flex-wrap justify-between gap-3">
        <Button asChild variant="outline">
          <Link href="/dashboard/vacancies">
            <ArrowLeft className="h-4 w-4" />
            Back to Vacancies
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
              : "Create Vacancy"}
        </Button>
      </div>
    </form>
  );
}
