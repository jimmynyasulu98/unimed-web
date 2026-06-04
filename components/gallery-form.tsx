"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  ImageIcon,
  LinkIcon,
  MapPin,
  Save,
  Upload
} from "lucide-react";
import {
  createGalleryItemAction,
  updateGalleryItemAction,
  type GalleryFormState
} from "@/app/dashboard/gallery/actions";
import { Button } from "@/components/ui/button";

const today = new Date().toISOString().slice(0, 10);

const initialState: GalleryFormState = {
  values: {
    title: "",
    category: "EVENTS",
    description: "",
    imageUrl: "",
    altText: "",
    location: "",
    startsAt: today,
    featured: false,
    published: true
  }
};

export function GalleryForm({
  initialValues,
  mode = "create"
}: {
  initialValues?: GalleryFormState["values"];
  mode?: "create" | "edit";
}) {
  const initialFormState: GalleryFormState = {
    values: {
      ...initialState.values,
      ...initialValues
    }
  };
  const [state, formAction, pending] = useActionState(
    mode === "edit" ? updateGalleryItemAction : createGalleryItemAction,
    initialFormState
  );
  const values = state.values;
  const [imageSource, setImageSource] = useState<"link" | "upload">("link");

  return (
    <form action={formAction} className="grid gap-5">
      {values.id ? <input name="id" type="hidden" value={values.id} /> : null}
      <input name="existingImageUrl" type="hidden" value={values.imageUrl} />

      {state.error ? (
        <div
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          role="alert"
        >
          {state.error}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-[1fr_240px]">
        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Title
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.title}
            name="title"
            placeholder="Gallery photo title"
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
            <option value="MEMBER_SERVICES">Member Services</option>
            <option value="STUDENT_COVER">Student Cover</option>
            <option value="RETIREES">Retirees</option>
            <option value="EVENTS">Events</option>
            <option value="OFFICE">Office</option>
            <option value="SCHEME_ACTIVITIES">Scheme Activities</option>
            <option value="UNIVERSITY_OUTREACH">University Outreach</option>
          </select>
        </label>
      </div>

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        Description
        <textarea
          className="min-h-24 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
          defaultValue={values.description}
          name="description"
          placeholder="Optional short description"
        />
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-3 rounded-md border bg-white p-4 text-sm font-bold text-brand-ink">
          <span className="inline-flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-brand-blue" />
            Image
          </span>
          <div className="flex flex-wrap gap-3 text-xs font-black">
            <label className="inline-flex items-center gap-2">
              <input
                checked={imageSource === "link"}
                className="h-4 w-4 accent-brand-blue"
                name="imageSource"
                onChange={() => setImageSource("link")}
                type="radio"
                value="link"
              />
              <LinkIcon className="h-3.5 w-3.5" />
              Add link
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                checked={imageSource === "upload"}
                className="h-4 w-4 accent-brand-blue"
                name="imageSource"
                onChange={() => setImageSource("upload")}
                type="radio"
                value="upload"
              />
              <Upload className="h-3.5 w-3.5" />
              Upload image
            </label>
          </div>
          {imageSource === "link" ? (
            <input
              className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
              defaultValue={values.imageUrl}
              name="imageUrl"
              placeholder="/uploads/images/gallery.jpg or https://..."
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

        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Alt Text
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.altText}
            name="altText"
            placeholder="Describe the image for accessibility"
          />
        </label>
      </div>

      <div className="grid gap-4 rounded-md border bg-secondary/45 p-4 md:grid-cols-[220px_1fr]">
        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          <span className="inline-flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-brand-blue" />
            Gallery Date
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
            <MapPin className="h-4 w-4 text-brand-blue" />
            Location
          </span>
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.location}
            name="location"
            placeholder="Optional location"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-5 rounded-md border bg-white p-4">
        <label className="inline-flex items-center gap-2 text-sm font-black text-brand-ink">
          <input
            className="h-4 w-4 accent-brand-blue"
            defaultChecked={values.featured}
            name="featured"
            type="checkbox"
          />
          Featured photo
        </label>
        <label className="inline-flex items-center gap-2 text-sm font-black text-brand-ink">
          <input
            className="h-4 w-4 accent-brand-blue"
            defaultChecked={values.published}
            name="published"
            type="checkbox"
          />
          Publish on gallery
        </label>
      </div>

      <div className="flex flex-wrap justify-between gap-3">
        <Button asChild variant="outline">
          <Link href="/dashboard/gallery">
            <ArrowLeft className="h-4 w-4" />
            Back to Gallery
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
              : "Add Gallery Photo"}
        </Button>
      </div>
    </form>
  );
}
