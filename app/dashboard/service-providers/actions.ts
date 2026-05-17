"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireDashboardUser } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

export type ServiceProviderFormState = {
  values: {
    id?: string;
    name: string;
    region: string;
    district: string;
    cover: string;
    services: string;
    specializedServices: string;
    serviceTypes: string[];
    ownership: string;
    acceptsCompZikomoCompEx: boolean;
    acceptsStandardAbaleStandardEx: boolean;
    acceptsStudent: boolean;
    published: boolean;
  };
  error?: string;
};

const regionValues = new Set(["SOUTHERN", "CENTRAL", "NORTHERN"]);
const coverValues = new Set(["FULL", "EIGHTY_FIVE", "LIMIT"]);
const serviceTypeValues = new Set([
  "HOSPITAL",
  "OPTICAL",
  "DENTAL",
  "PHARMACY",
  "DIAGNOSTICS"
]);

export async function createServiceProviderAction(
  _previousState: ServiceProviderFormState,
  formData: FormData
): Promise<ServiceProviderFormState> {
  const actor = await requireDashboardUser();

  const values = getServiceProviderValues(formData);
  const error = validateServiceProvider(values);

  if (error) {
    return {
      values,
      error
    };
  }

  const slug = await buildUniqueSlug(values.name, values.region, values.district);

  const provider = await prisma.serviceProvider.create({
    data: {
      name: values.name,
      slug,
      region: values.region as "SOUTHERN" | "CENTRAL" | "NORTHERN",
      district: values.district,
      cover: values.cover as "FULL" | "EIGHTY_FIVE" | "LIMIT",
      services: values.services,
      specializedServices: values.specializedServices || null,
      serviceTypes: values.serviceTypes as Array<
        "HOSPITAL" | "OPTICAL" | "DENTAL" | "PHARMACY" | "DIAGNOSTICS"
      >,
      ownership: values.ownership,
      acceptsCompZikomoCompEx: values.acceptsCompZikomoCompEx,
      acceptsStandardAbaleStandardEx: values.acceptsStandardAbaleStandardEx,
      acceptsStudent: values.acceptsStudent,
      published: values.published
    }
  });

  await logAuditEvent({
    actor,
    action: "CREATE",
    entityType: "Service provider",
    entityId: provider.id,
    entityLabel: provider.name,
    summary: `Created service provider "${provider.name}".`
  });

  revalidateServiceProviderPaths();
  redirect("/dashboard/service-providers");
}

export async function updateServiceProviderAction(
  _previousState: ServiceProviderFormState,
  formData: FormData
): Promise<ServiceProviderFormState> {
  const actor = await requireDashboardUser();

  const values = getServiceProviderValues(formData);
  const id = String(formData.get("id") || "").trim();

  if (!id) {
    return {
      values,
      error: "Service provider record is missing. Return to the list and try again."
    };
  }

  const error = validateServiceProvider(values);

  if (error) {
    return {
      values: {
        ...values,
        id
      },
      error
    };
  }

  const existing = await prisma.serviceProvider.findUnique({
    where: { id },
    select: {
      id: true
    }
  });

  if (!existing) {
    return {
      values: {
        ...values,
        id
      },
      error: "Service provider could not be found. It may have been removed."
    };
  }

  const provider = await prisma.serviceProvider.update({
    where: { id },
    data: {
      name: values.name,
      region: values.region as "SOUTHERN" | "CENTRAL" | "NORTHERN",
      district: values.district,
      cover: values.cover as "FULL" | "EIGHTY_FIVE" | "LIMIT",
      services: values.services,
      specializedServices: values.specializedServices || null,
      serviceTypes: values.serviceTypes as Array<
        "HOSPITAL" | "OPTICAL" | "DENTAL" | "PHARMACY" | "DIAGNOSTICS"
      >,
      ownership: values.ownership,
      acceptsCompZikomoCompEx: values.acceptsCompZikomoCompEx,
      acceptsStandardAbaleStandardEx: values.acceptsStandardAbaleStandardEx,
      acceptsStudent: values.acceptsStudent,
      published: values.published
    }
  });

  await logAuditEvent({
    actor,
    action: "UPDATE",
    entityType: "Service provider",
    entityId: provider.id,
    entityLabel: provider.name,
    summary: `Updated service provider "${provider.name}".`
  });

  revalidateServiceProviderPaths();
  redirect("/dashboard/service-providers");
}

export async function deleteServiceProviderAction(formData: FormData) {
  const actor = await requireDashboardUser();

  const id = String(formData.get("id") || "").trim();

  if (!id) {
    redirect("/dashboard/service-providers");
  }

  const existing = await prisma.serviceProvider.findUnique({
    where: { id },
    select: {
      id: true,
      name: true
    }
  });

  if (existing) {
    await prisma.serviceProvider.delete({
      where: { id }
    });

    await logAuditEvent({
      actor,
      action: "DELETE",
      entityType: "Service provider",
      entityId: existing.id,
      entityLabel: existing.name,
      summary: `Deleted service provider "${existing.name}".`
    });

    revalidateServiceProviderPaths();
  }

  redirect("/dashboard/service-providers");
}

function getServiceProviderValues(
  formData: FormData
): ServiceProviderFormState["values"] {
  return {
    name: cleanText(String(formData.get("name") || "")),
    region: String(formData.get("region") || "SOUTHERN"),
    district: cleanText(String(formData.get("district") || "")),
    cover: String(formData.get("cover") || "FULL"),
    services: cleanText(String(formData.get("services") || "")),
    specializedServices: cleanText(
      String(formData.get("specializedServices") || "")
    ),
    serviceTypes: formData
      .getAll("serviceTypes")
      .map((value) => String(value))
      .filter((value) => serviceTypeValues.has(value)),
    ownership: cleanText(String(formData.get("ownership") || "")),
    acceptsCompZikomoCompEx: formData.get("acceptsCompZikomoCompEx") === "on",
    acceptsStandardAbaleStandardEx:
      formData.get("acceptsStandardAbaleStandardEx") === "on",
    acceptsStudent: formData.get("acceptsStudent") === "on",
    published: formData.get("published") === "on"
  };
}

function validateServiceProvider(values: ServiceProviderFormState["values"]) {
  if (values.name.length < 3) {
    return "Enter a provider name with at least 3 characters.";
  }

  if (!regionValues.has(values.region)) {
    return "Choose a valid provider region.";
  }

  if (values.district.length < 2) {
    return "Enter the provider district.";
  }

  if (!coverValues.has(values.cover)) {
    return "Choose a valid cover percentage.";
  }

  if (values.services.length < 3) {
    return "Enter the services offered by this provider.";
  }

  if (values.serviceTypes.length === 0) {
    return "Choose at least one service type.";
  }

  if (values.ownership.length < 2) {
    return "Enter the ownership type, such as Private, CHAM, Government or University.";
  }

  return "";
}

async function buildUniqueSlug(name: string, region: string, district: string) {
  const baseSlug = slugify(name);
  let slug = baseSlug || "service-provider";
  let suffix = 2;

  while (
    await prisma.serviceProvider.findFirst({
      where: {
        slug,
        region: region as "SOUTHERN" | "CENTRAL" | "NORTHERN",
        district
      },
      select: {
        id: true
      }
    })
  ) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

function revalidateServiceProviderPaths() {
  revalidatePath("/");
  revalidatePath("/service-providers");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/service-providers");
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90);
}

function cleanText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}
