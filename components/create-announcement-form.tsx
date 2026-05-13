"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  FileText,
  ImageIcon,
  LinkIcon,
  Save,
  Upload
} from "lucide-react";
import {
  createAnnouncementAction,
  updateAnnouncementAction,
  type CreateAnnouncementState
} from "@/app/dashboard/announcements/actions";
import { Button } from "@/components/ui/button";

const today = new Date().toISOString().slice(0, 10);

const initialState: CreateAnnouncementState = {
  values: {
    title: "",
    category: "NOTICES",
    excerpt: "",
    content: "",
    imageUrl: "",
    documentUrl: "",
    publishedAt: today,
    featured: false,
    published: true
  }
};

export function CreateAnnouncementForm({
  initialValues,
  mode = "create"
}: {
  initialValues?: CreateAnnouncementState["values"];
  mode?: "create" | "edit";
}) {
  const initialFormState: CreateAnnouncementState = {
    values: {
      ...initialState.values,
      ...initialValues
    }
  };
  const [state, formAction, pending] = useActionState(
    mode === "edit" ? updateAnnouncementAction : createAnnouncementAction,
    initialFormState
  );
  const values = state.values;
  const [imageSource, setImageSource] = useState<"link" | "upload">("link");
  const [documentSource, setDocumentSource] = useState<"link" | "upload">(
    "link"
  );

  return (
    <form action={formAction} className="grid gap-5">
      {values.id ? <input name="id" type="hidden" value={values.id} /> : null}
      <input name="existingImageUrl" type="hidden" value={values.imageUrl} />
      <input
        name="existingDocumentUrl"
        type="hidden"
        value={values.documentUrl}
      />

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
          Title
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.title}
            name="title"
            placeholder="Announcement title"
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
            <option value="NOTICES">Notices</option>
            <option value="SERVICE_PROVIDERS">Service Providers</option>
            <option value="MEMBER_UPDATES">Member Updates</option>
            <option value="DOWNLOADS">Downloads</option>
          </select>
        </label>
      </div>

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        Excerpt
        <textarea
          className="min-h-24 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
          defaultValue={values.excerpt}
          name="excerpt"
          placeholder="Short summary shown on the announcements page"
          required
        />
      </label>

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        Full Content
        <textarea
          className="min-h-44 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
          defaultValue={values.content}
          name="content"
          placeholder="Full announcement details. Leave blank to use the excerpt on the detail page."
        />
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-3 rounded-md border bg-white p-4">
          <span className="inline-flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-brand-blue" />
            Image
          </span>
          <AttachmentSourceControls
            name="imageSource"
            onChange={setImageSource}
            value={imageSource}
          />
          {imageSource === "link" ? (
            <input
              className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
              defaultValue={values.imageUrl}
              name="imageUrl"
              placeholder="/uploads/images/notice.jpg or https://..."
            />
          ) : (
            <input
              accept="image/jpeg,image/png,image/gif,image/webp"
              className="rounded-md border bg-white px-3 py-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-brand-blue file:px-3 file:py-2 file:text-sm file:font-bold file:text-white"
              name="imageFile"
              type="file"
            />
          )}
        </div>

        <div className="grid gap-3 rounded-md border bg-white p-4">
          <span className="inline-flex items-center gap-2">
            <FileText className="h-4 w-4 text-brand-blue" />
            Attachment
          </span>
          <AttachmentSourceControls
            name="documentSource"
            onChange={setDocumentSource}
            value={documentSource}
          />
          {documentSource === "link" ? (
            <input
              className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
              defaultValue={values.documentUrl}
              name="documentUrl"
              placeholder="/uploads/documents/notice.pdf or https://..."
            />
          ) : (
            <input
              accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.jpg,.jpeg,.png,.gif,.webp,.mp4,.webm,.mov"
              className="rounded-md border bg-white px-3 py-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-brand-blue file:px-3 file:py-2 file:text-sm file:font-bold file:text-white"
              name="documentFile"
              type="file"
            />
          )}
        </div>
      </div>

      <div className="grid gap-4 rounded-md border bg-secondary/45 p-4 md:grid-cols-[220px_1fr]">
        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          <span className="inline-flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-brand-blue" />
            Publish Date
          </span>
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.publishedAt}
            name="publishedAt"
            type="date"
          />
        </label>

        <div className="flex flex-wrap items-end gap-5">
          <label className="inline-flex items-center gap-2 text-sm font-black text-brand-ink">
            <input
              className="h-4 w-4 accent-brand-blue"
              defaultChecked={values.featured}
              name="featured"
              type="checkbox"
            />
            Featured announcement
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-black text-brand-ink">
            <input
              className="h-4 w-4 accent-brand-blue"
              defaultChecked={values.published}
              name="published"
              type="checkbox"
            />
            Publish immediately
          </label>
        </div>
      </div>

      <div className="flex flex-wrap justify-between gap-3">
        <Button asChild variant="outline">
          <Link href="/dashboard/announcements">
            <ArrowLeft className="h-4 w-4" />
            Back to Announcements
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
              : "Create Announcement"}
        </Button>
      </div>
    </form>
  );
}

function AttachmentSourceControls({
  name,
  onChange,
  value
}: {
  name: string;
  onChange: (value: "link" | "upload") => void;
  value: "link" | "upload";
}) {
  return (
    <div className="flex flex-wrap gap-3 text-xs font-black text-brand-ink">
      <label className="inline-flex items-center gap-2">
        <input
          checked={value === "link"}
          className="h-4 w-4 accent-brand-blue"
          name={name}
          onChange={() => onChange("link")}
          type="radio"
          value="link"
        />
        <LinkIcon className="h-3.5 w-3.5" />
        Add link
      </label>
      <label className="inline-flex items-center gap-2">
        <input
          checked={value === "upload"}
          className="h-4 w-4 accent-brand-blue"
          name={name}
          onChange={() => onChange("upload")}
          type="radio"
          value="upload"
        />
        <Upload className="h-3.5 w-3.5" />
        Upload file
      </label>
    </div>
  );
}
