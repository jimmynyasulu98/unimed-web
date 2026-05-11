"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, FileText, LinkIcon, Save } from "lucide-react";
import {
  createDownloadAction,
  updateDownloadAction,
  type DownloadFormState
} from "@/app/dashboard/downloads/actions";
import { Button } from "@/components/ui/button";

const initialState: DownloadFormState = {
  values: {
    title: "",
    category: "MEMBER_GUIDES",
    description: "",
    fileType: "PDF",
    href: "",
    sortOrder: "0",
    published: true
  }
};

export function DownloadForm({
  initialValues,
  mode = "create"
}: {
  initialValues?: DownloadFormState["values"];
  mode?: "create" | "edit";
}) {
  const initialFormState: DownloadFormState = {
    values: {
      ...initialState.values,
      ...initialValues
    }
  };
  const [state, formAction, pending] = useActionState(
    mode === "edit" ? updateDownloadAction : createDownloadAction,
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

      <div className="grid gap-4 md:grid-cols-[1fr_220px]">
        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Document Title
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.title}
            name="title"
            placeholder="Member guide"
            required
          />
        </label>

        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Category
          <select
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.category}
            name="category"
            required
          >
            <option value="MEMBER_GUIDES">Member Guides</option>
            <option value="REGISTRATION">Registration</option>
            <option value="CLAIMS">Claims</option>
            <option value="PROVIDER_LISTS">Provider Lists</option>
            <option value="REPORTS">Reports</option>
            <option value="POLICIES">Policies</option>
            <option value="NEWSLETTERS">Newsletters</option>
          </select>
        </label>
      </div>

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        Description
        <textarea
          className="min-h-24 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
          defaultValue={values.description}
          name="description"
          placeholder="Short description shown on the downloads page"
          required
        />
      </label>

      <div className="grid gap-4 md:grid-cols-[1fr_140px_140px]">
        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          <span className="inline-flex items-center gap-2">
            <LinkIcon className="h-4 w-4 text-brand-blue" />
            File URL or Storage Path
          </span>
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.href}
            name="href"
            placeholder="/documents/member-guide.pdf or https://..."
            required
          />
        </label>

        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          <span className="inline-flex items-center gap-2">
            <FileText className="h-4 w-4 text-brand-blue" />
            File Type
          </span>
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm uppercase outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.fileType}
            name="fileType"
            placeholder="PDF"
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

      <div className="rounded-md border bg-secondary/45 p-4">
        <label className="inline-flex items-center gap-2 text-sm font-black text-brand-ink">
          <input
            className="h-4 w-4 accent-brand-blue"
            defaultChecked={values.published}
            name="published"
            type="checkbox"
          />
          Publish on downloads page
        </label>
      </div>

      <div className="flex flex-wrap justify-between gap-3">
        <Button asChild variant="outline">
          <Link href="/dashboard/downloads">
            <ArrowLeft className="h-4 w-4" />
            Back to Downloads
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
              : "Create Download"}
        </Button>
      </div>
    </form>
  );
}
