"use server";

import { revalidatePath } from "next/cache";
import { requireDashboardUser } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { resolveAttachmentField } from "@/lib/dashboard-attachments";
import { type HomeDepartment, type HomeFaq } from "@/lib/home-content";
import { prisma } from "@/lib/prisma";

export type DashboardHomeUniversity = {
  abbr: string;
  id: string;
  logo: string;
  name: string;
};

export type HomeContentFormValues = {
  departments: HomeDepartment[];
  directorImageUrl: string;
  directorName: string;
  directorRemark: string;
  directorRole: string;
  directorTitle: string;
  faqs: HomeFaq[];
  universities: DashboardHomeUniversity[];
};

export type HomeContentFormState = {
  error?: string;
  success?: string;
  values: HomeContentFormValues;
};

const homeContentKey = "home";
const departmentIconKeys = new Set(["accounts", "information", "medical"]);

export async function updateHomeContentAction(
  _previousState: HomeContentFormState,
  formData: FormData
): Promise<HomeContentFormState> {
  const actor = await requireDashboardUser();
  const result = await getHomeContentValues(formData);
  const values = result.values;
  const error = result.error || validateHomeContent(values);

  if (error) {
    return {
      values,
      error
    };
  }

  const homeContent = await prisma.homeContent.upsert({
    where: {
      key: homeContentKey
    },
    create: {
      key: homeContentKey,
      directorImageUrl: values.directorImageUrl,
      directorName: values.directorName,
      directorRemark: values.directorRemark,
      directorRole: values.directorRole,
      directorTitle: values.directorTitle,
      departments: values.departments,
      faqs: values.faqs
    },
    update: {
      directorImageUrl: values.directorImageUrl,
      directorName: values.directorName,
      directorRemark: values.directorRemark,
      directorRole: values.directorRole,
      directorTitle: values.directorTitle,
      departments: values.departments,
      faqs: values.faqs
    }
  });

  await Promise.all(
    values.universities.map((university) =>
      university.id.startsWith("default-")
        ? Promise.resolve(null)
        : prisma.university.update({
            where: {
              id: university.id
            },
            data: {
              logoUrl: university.logo || null
            }
          })
    )
  );

  await logAuditEvent({
    actor,
    action: "UPDATE",
    entityType: "Home content",
    entityId: homeContent.id,
    entityLabel: "Home page",
    summary: "Updated home page content, media and FAQs."
  });

  revalidateHomeContentPaths();

  return {
    values,
    success: "Home page content saved."
  };
}

async function getHomeContentValues(
  formData: FormData
): Promise<{ error?: string; values: HomeContentFormValues }> {
  const directorImage = await resolveAttachmentField({
    assetType: "image",
    currentValue: String(formData.get("existingDirectorImageUrl") || ""),
    expectedCategories: ["images"],
    fileField: "directorImageFile",
    formData,
    label: "director image",
    modeField: "directorImageSource",
    required: true,
    urlField: "directorImageUrl"
  });

  const universityResult = await getUniversityValues(formData);
  const departmentResult = await getDepartmentValues(formData);
  const faqs = getFaqValues(formData);

  return {
    error:
      directorImage.error || universityResult.error || departmentResult.error,
    values: {
      departments: departmentResult.departments,
      directorImageUrl: directorImage.value,
      directorName: cleanText(String(formData.get("directorName") || "")),
      directorRemark: cleanText(String(formData.get("directorRemark") || "")),
      directorRole: cleanText(String(formData.get("directorRole") || "")),
      directorTitle: cleanText(String(formData.get("directorTitle") || "")),
      faqs,
      universities: universityResult.universities
    }
  };
}

async function getUniversityValues(
  formData: FormData
): Promise<{ error?: string; universities: DashboardHomeUniversity[] }> {
  const count = clampCount(String(formData.get("universityCount") || "0"), 20);
  const universities: DashboardHomeUniversity[] = [];
  let error = "";

  for (let index = 0; index < count; index += 1) {
    const id = String(formData.get(`universityId_${index}`) || "").trim();
    const name = cleanText(String(formData.get(`universityName_${index}`) || ""));
    const abbr = cleanText(String(formData.get(`universityAbbr_${index}`) || ""));

    if (!id || !name || !abbr) {
      continue;
    }

    const logo = await resolveAttachmentField({
      assetType: "image",
      currentValue: String(formData.get(`existingUniversityLogo_${index}`) || ""),
      expectedCategories: ["images"],
      fileField: `universityLogoFile_${index}`,
      formData,
      label: `${abbr} logo`,
      modeField: `universityLogoSource_${index}`,
      required: false,
      urlField: `universityLogo_${index}`
    });

    if (logo.error && !error) {
      error = logo.error;
    }

    universities.push({
      abbr,
      id,
      logo: logo.value,
      name
    });
  }

  return {
    error,
    universities
  };
}

async function getDepartmentValues(
  formData: FormData
): Promise<{ departments: HomeDepartment[]; error?: string }> {
  const count = clampCount(String(formData.get("departmentCount") || "0"), 12);
  const departments: HomeDepartment[] = [];
  let error = "";

  for (let index = 0; index < count; index += 1) {
    const title = cleanText(String(formData.get(`departmentTitle_${index}`) || ""));
    const text = cleanText(String(formData.get(`departmentText_${index}`) || ""));
    const email = cleanText(String(formData.get(`departmentEmail_${index}`) || ""));
    const iconKey = normalizeDepartmentIcon(
      String(formData.get(`departmentIconKey_${index}`) || "")
    );

    if (!title && !text && !email) {
      continue;
    }

    const image = await resolveAttachmentField({
      assetType: "image",
      currentValue: String(formData.get(`existingDepartmentImage_${index}`) || ""),
      expectedCategories: ["images"],
      fileField: `departmentImageFile_${index}`,
      formData,
      label: `${title || "department"} image`,
      modeField: `departmentImageSource_${index}`,
      required: true,
      urlField: `departmentImage_${index}`
    });

    if (image.error && !error) {
      error = image.error;
    }

    departments.push({
      email,
      iconKey,
      image: image.value,
      text,
      title
    });
  }

  return {
    departments,
    error
  };
}

function getFaqValues(formData: FormData): HomeFaq[] {
  const count = clampCount(String(formData.get("faqCount") || "0"), 20);
  const faqs: HomeFaq[] = [];

  for (let index = 0; index < count; index += 1) {
    const title = cleanText(String(formData.get(`faqTitle_${index}`) || ""));
    const content = splitLines(String(formData.get(`faqContent_${index}`) || ""));

    if (!title && content.length === 0) {
      continue;
    }

    faqs.push({
      content,
      title
    });
  }

  return faqs;
}

function validateHomeContent(values: HomeContentFormValues) {
  if (!values.directorTitle) {
    return "Enter the director section title.";
  }

  if (!values.directorRemark || values.directorRemark.length < 20) {
    return "Enter the director remark with at least 20 characters.";
  }

  if (!values.directorName) {
    return "Enter the director name.";
  }

  if (!values.directorRole) {
    return "Enter the director role.";
  }

  if (!values.directorImageUrl) {
    return "Add a director image URL or upload an image.";
  }

  if (values.departments.length === 0) {
    return "Add at least one department.";
  }

  for (const department of values.departments) {
    if (!department.title || !department.text || !department.email) {
      return "Each department needs a title, description and email.";
    }

    if (!department.image) {
      return `Add an image for ${department.title}.`;
    }
  }

  if (values.faqs.length === 0) {
    return "Add at least one FAQ.";
  }

  for (const faq of values.faqs) {
    if (!faq.title || faq.content.length === 0) {
      return "Each FAQ needs a question and at least one answer line.";
    }
  }

  return "";
}

function revalidateHomeContentPaths() {
  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/home-content");
}

function normalizeDepartmentIcon(value: string): HomeDepartment["iconKey"] {
  return departmentIconKeys.has(value)
    ? (value as HomeDepartment["iconKey"])
    : "medical";
}

function clampCount(value: string, maximum: number) {
  const count = Number(value);

  if (!Number.isInteger(count) || count < 0) {
    return 0;
  }

  return Math.min(count, maximum);
}

function cleanText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function splitLines(value: string) {
  return value
    .split(/\r?\n/)
    .map(cleanText)
    .filter(Boolean);
}
