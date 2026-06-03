"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, Save, ShieldCheck, Stethoscope } from "lucide-react";
import {
  createServiceProviderAction,
  updateServiceProviderAction,
  type ServiceProviderFormState
} from "@/app/dashboard/service-providers/actions";
import { Button } from "@/components/ui/button";

const serviceTypes = [
  ["HOSPITAL", "Hospital"],
  ["OPTICAL", "Optical"],
  ["DENTAL", "Dental"],
  ["PHARMACY", "Pharmacy"],
  ["DIAGNOSTICS", "Diagnostics"]
] as const;

const initialState: ServiceProviderFormState = {
  values: {
    name: "",
    region: "SOUTHERN",
    district: "",
    cover: "FULL",
    services: "",
    specializedServices: "",
    serviceTypes: ["HOSPITAL"],
    ownership: "Private",
    acceptsCompZikomoCompEx: true,
    acceptsStandardAbaleStandardEx: true,
    acceptsStudent: true,
    published: true
  }
};

export function ServiceProviderForm({
  initialValues,
  mode = "create"
}: {
  initialValues?: ServiceProviderFormState["values"];
  mode?: "create" | "edit";
}) {
  const initialFormState: ServiceProviderFormState = {
    values: {
      ...initialState.values,
      ...initialValues
    }
  };
  const [state, formAction, pending] = useActionState(
    mode === "edit"
      ? updateServiceProviderAction
      : createServiceProviderAction,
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

      <div className="grid gap-4 md:grid-cols-[1fr_220px_180px]">
        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Provider Name
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.name}
            name="name"
            placeholder="Provider name"
            required
          />
        </label>

        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Region
          <select
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.region}
            name="region"
            required
          >
            <option value="SOUTHERN">Southern Region</option>
            <option value="CENTRAL">Central Region</option>
            <option value="NORTHERN">Northern Region</option>
          </select>
        </label>

        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Cover Percentage
          <select
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.cover}
            name="cover"
            required
          >
            <option value="FULL">100%</option>
            <option value="EIGHTY_FIVE">85%</option>
            <option value="LIMIT">Limit</option>
          </select>
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_220px]">
        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          District
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.district}
            name="district"
            placeholder="Blantyre"
            required
          />
        </label>

        <label className="grid gap-2 text-sm font-bold text-brand-ink">
          Ownership
          <input
            className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
            defaultValue={values.ownership}
            name="ownership"
            placeholder="Private, CHAM, Government"
            required
          />
        </label>
      </div>

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        Services Offered
        <textarea
          className="min-h-24 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
          defaultValue={values.services}
          name="services"
          placeholder="General OPD and inpatient"
          required
        />
      </label>

      <label className="grid gap-2 text-sm font-bold text-brand-ink">
        Specialised Services
        <textarea
          className="min-h-24 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
          defaultValue={values.specializedServices}
          name="specializedServices"
          placeholder="Optional: Dentistry, Ophthalmology, Surgery..."
        />
      </label>

      <div className="grid gap-3 rounded-md border bg-white p-4">
        <div className="flex items-center gap-2 text-sm font-black text-brand-navy">
          <Stethoscope className="h-4 w-4 text-brand-blue" />
          Service Types
        </div>
        <div className="flex flex-wrap gap-3">
          {serviceTypes.map(([value, label]) => (
            <label
              className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-bold text-brand-ink"
              key={value}
            >
              <input
                className="h-4 w-4 accent-brand-blue"
                defaultChecked={values.serviceTypes.includes(value)}
                name="serviceTypes"
                type="checkbox"
                value={value}
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      <div className="grid gap-3 rounded-md border bg-secondary/45 p-4">
        <div className="flex items-center gap-2 text-sm font-black text-brand-navy">
          <ShieldCheck className="h-4 w-4 text-brand-blue" />
          Covers Accepted
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <label className="inline-flex items-center gap-2 text-sm font-bold text-brand-ink">
            <input
              className="h-4 w-4 accent-brand-blue"
              defaultChecked={values.acceptsCompZikomoCompEx}
              name="acceptsCompZikomoCompEx"
              type="checkbox"
            />
            COMP, ZIKOMO, COMP EX
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-bold text-brand-ink">
            <input
              className="h-4 w-4 accent-brand-blue"
              defaultChecked={values.acceptsStandardAbaleStandardEx}
              name="acceptsStandardAbaleStandardEx"
              type="checkbox"
            />
            STANDARD, ABALE, STANDARD EX
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-bold text-brand-ink">
            <input
              className="h-4 w-4 accent-brand-blue"
              defaultChecked={values.acceptsStudent}
              name="acceptsStudent"
              type="checkbox"
            />
            Student
          </label>
        </div>
      </div>

      <div className="rounded-md border bg-white p-4">
        <label className="inline-flex items-center gap-2 text-sm font-black text-brand-ink">
          <input
            className="h-4 w-4 accent-brand-blue"
            defaultChecked={values.published}
            name="published"
            type="checkbox"
          />
          Publish on service providers page
        </label>
      </div>

      <div className="flex flex-wrap justify-between gap-3">
        <Button asChild variant="outline">
          <Link href="/dashboard/service-providers">
            <ArrowLeft className="h-4 w-4" />
            Back to Providers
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
              : "Add Provider"}
        </Button>
      </div>
    </form>
  );
}
