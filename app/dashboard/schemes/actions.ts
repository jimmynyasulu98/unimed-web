"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireDashboardUser } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { defaultFinancialYear } from "@/lib/cover-benefits.mjs";
import { prisma } from "@/lib/prisma";

export type CoverBenefitInput = {
  id?: string;
  category: string;
  details: string;
  icon: string;
};

export type CoverFaqInput = {
  id?: string;
  question: string;
  answer: string;
};

export type CoverFormState = {
  values: {
    id?: string;
    title: string;
    audience: string;
    description: string;
    eligibilitySummary: string;
    waitingPeriod: string;
    annualLimit: string;
    hospitalCover: string;
    eligibilityDetails: string;
    waitingPeriodDetails: string;
    noteTitle: string;
    noteItems: string;
    schedulePdfUrl: string;
    sortOrder: string;
    published: boolean;
    benefitRows: CoverBenefitInput[];
    faqs: CoverFaqInput[];
  };
  error?: string;
};

const benefitIconValues = new Set([
  "",
  "activity",
  "baby",
  "brain",
  "building",
  "calendar-plus",
  "clipboard-check",
  "clipboard-list",
  "ear",
  "glasses",
  "heart-pulse",
  "hospital",
  "pill",
  "tooth"
]);

export async function createCoverAction(
  _previousState: CoverFormState,
  formData: FormData
): Promise<CoverFormState> {
  const actor = await requireDashboardUser();

  const values = getCoverValues(formData);
  const error = validateCover(values);

  if (error) {
    return {
      values,
      error
    };
  }

  const slug = await buildUniqueSlug(values.title);
  const financialYear = await getActiveFinancialYear();

  const cover = await prisma.cover.create({
    data: {
      title: values.title,
      slug,
      audience: values.audience,
      description: values.description,
      eligibilitySummary: optional(values.eligibilitySummary),
      waitingPeriod: optional(values.waitingPeriod),
      annualLimit: optional(values.annualLimit),
      hospitalCover: optional(values.hospitalCover),
      eligibilityDetails: splitLines(values.eligibilityDetails),
      waitingPeriodDetails: splitLines(values.waitingPeriodDetails),
      noteTitle: optional(values.noteTitle),
      noteItems: splitLines(values.noteItems),
      schedulePdfUrl: optional(values.schedulePdfUrl),
      sortOrder: Number(values.sortOrder || 0),
      published: values.published,
      benefitRows: {
        create: values.benefitRows.map((benefit, index) => ({
          financialYearId: financialYear.id,
          category: benefit.category,
          details: splitLines(benefit.details),
          icon: benefit.icon || null,
          sortOrder: index + 1
        }))
      },
      faqs: {
        create: values.faqs.map((faq, index) => ({
          question: faq.question,
          answer: faq.answer,
          sortOrder: index + 1
        }))
      }
    }
  });

  await logAuditEvent({
    actor,
    action: "CREATE",
    entityType: "Scheme cover",
    entityId: cover.id,
    entityLabel: cover.title,
    summary: `Created scheme cover "${cover.title}".`
  });

  revalidateCoverPaths(slug);
  redirect("/dashboard/schemes");
}

export async function updateCoverAction(
  _previousState: CoverFormState,
  formData: FormData
): Promise<CoverFormState> {
  const actor = await requireDashboardUser();

  const values = getCoverValues(formData);
  const id = String(formData.get("id") || "").trim();

  if (!id) {
    return {
      values,
      error: "Cover record is missing. Return to the list and try again."
    };
  }

  const error = validateCover(values);

  if (error) {
    return {
      values: {
        ...values,
        id
      },
      error
    };
  }

  const existing = await prisma.cover.findUnique({
    where: { id },
    select: {
      slug: true
    }
  });

  if (!existing) {
    return {
      values: {
        ...values,
        id
      },
      error: "Cover could not be found. It may have been removed."
    };
  }

  const financialYear = await getActiveFinancialYear();

  const [, , cover] = await prisma.$transaction([
    prisma.coverBenefit.deleteMany({
      where: {
        coverId: id,
        financialYearId: financialYear.id
      }
    }),
    prisma.coverFaq.deleteMany({
      where: {
        coverId: id
      }
    }),
    prisma.cover.update({
      where: { id },
      data: {
        title: values.title,
        audience: values.audience,
        description: values.description,
        eligibilitySummary: optional(values.eligibilitySummary),
        waitingPeriod: optional(values.waitingPeriod),
        annualLimit: optional(values.annualLimit),
        hospitalCover: optional(values.hospitalCover),
        eligibilityDetails: splitLines(values.eligibilityDetails),
        waitingPeriodDetails: splitLines(values.waitingPeriodDetails),
        noteTitle: optional(values.noteTitle),
        noteItems: splitLines(values.noteItems),
        schedulePdfUrl: optional(values.schedulePdfUrl),
        sortOrder: Number(values.sortOrder || 0),
        published: values.published,
        benefitRows: {
          create: values.benefitRows.map((benefit, index) => ({
            financialYearId: financialYear.id,
            category: benefit.category,
            details: splitLines(benefit.details),
            icon: benefit.icon || null,
            sortOrder: index + 1
          }))
        },
        faqs: {
          create: values.faqs.map((faq, index) => ({
            question: faq.question,
            answer: faq.answer,
            sortOrder: index + 1
          }))
        }
      }
    })
  ]);

  await logAuditEvent({
    actor,
    action: "UPDATE",
    entityType: "Scheme cover",
    entityId: cover.id,
    entityLabel: cover.title,
    summary: `Updated scheme cover "${cover.title}".`
  });

  revalidateCoverPaths(existing.slug);
  redirect("/dashboard/schemes");
}

export async function deleteCoverAction(formData: FormData) {
  const actor = await requireDashboardUser();

  const id = String(formData.get("id") || "").trim();

  if (!id) {
    redirect("/dashboard/schemes");
  }

  const existing = await prisma.cover.findUnique({
    where: { id },
    select: {
      slug: true,
      title: true
    }
  });

  if (existing) {
    await prisma.cover.delete({
      where: { id }
    });

    await logAuditEvent({
      actor,
      action: "DELETE",
      entityType: "Scheme cover",
      entityId: id,
      entityLabel: existing.title,
      summary: `Deleted scheme cover "${existing.title}".`
    });

    revalidateCoverPaths(existing.slug);
  }

  redirect("/dashboard/schemes");
}

function getCoverValues(formData: FormData): CoverFormState["values"] {
  return {
    title: cleanText(String(formData.get("title") || "")),
    audience: cleanText(String(formData.get("audience") || "")),
    description: cleanText(String(formData.get("description") || "")),
    eligibilitySummary: cleanText(
      String(formData.get("eligibilitySummary") || "")
    ),
    waitingPeriod: cleanText(String(formData.get("waitingPeriod") || "")),
    annualLimit: cleanText(String(formData.get("annualLimit") || "")),
    hospitalCover: cleanText(String(formData.get("hospitalCover") || "")),
    eligibilityDetails: cleanMultilineText(
      String(formData.get("eligibilityDetails") || "")
    ),
    waitingPeriodDetails: cleanMultilineText(
      String(formData.get("waitingPeriodDetails") || "")
    ),
    noteTitle: cleanText(String(formData.get("noteTitle") || "")),
    noteItems: cleanMultilineText(String(formData.get("noteItems") || "")),
    schedulePdfUrl: cleanUrlLikeValue(String(formData.get("schedulePdfUrl") || "")),
    sortOrder: String(formData.get("sortOrder") || "0").trim(),
    published: formData.get("published") === "on",
    benefitRows: getRepeatedRows(formData, "benefitCategory").map(
      (_value, index) => ({
        category: cleanText(
          String(formData.getAll("benefitCategory")[index] || "")
        ),
        details: cleanMultilineText(
          String(formData.getAll("benefitDetails")[index] || "")
        ),
        icon: String(formData.getAll("benefitIcon")[index] || "")
      })
    ),
    faqs: getRepeatedRows(formData, "faqQuestion").map((_value, index) => ({
      question: cleanText(String(formData.getAll("faqQuestion")[index] || "")),
      answer: cleanMultilineText(String(formData.getAll("faqAnswer")[index] || ""))
    }))
  };
}

function validateCover(values: CoverFormState["values"]) {
  if (values.title.length < 3) {
    return "Enter a cover title with at least 3 characters.";
  }

  if (values.audience.length < 3) {
    return "Enter the audience or eligibility summary for this cover.";
  }

  if (values.description.length < 20) {
    return "Enter a cover description with at least 20 characters.";
  }

  if (
    values.sortOrder &&
    (!/^\d+$/.test(values.sortOrder) || Number(values.sortOrder) > 9999)
  ) {
    return "Sort order must be a number between 0 and 9999.";
  }

  if (values.schedulePdfUrl && !isSafeUrlOrPath(values.schedulePdfUrl)) {
    return "Schedule PDF URL must be a relative path or an http/https URL.";
  }

  const benefitRows = values.benefitRows.filter(
    (benefit) => benefit.category || benefit.details
  );
  const benefitCategories = new Set<string>();

  if (benefitRows.length === 0) {
    return "Add at least one benefit category and benefit details.";
  }

  for (const benefit of benefitRows) {
    if (benefit.category.length < 3) {
      return "Each benefit row needs a benefit category.";
    }

    if (splitLines(benefit.details).length === 0) {
      return `Add benefit details for "${benefit.category}".`;
    }

    if (!benefitIconValues.has(benefit.icon)) {
      return `Choose a valid icon for "${benefit.category}".`;
    }

    const categoryKey = benefit.category.toLowerCase();

    if (benefitCategories.has(categoryKey)) {
      return `The benefit category "${benefit.category}" is duplicated. Each benefit category must be unique.`;
    }

    benefitCategories.add(categoryKey);
  }

  const faqQuestions = new Set<string>();

  for (const faq of values.faqs.filter((item) => item.question || item.answer)) {
    if (faq.question.length < 5 || faq.answer.length < 10) {
      return "Each FAQ needs a clear question and answer.";
    }

    const questionKey = faq.question.toLowerCase();

    if (faqQuestions.has(questionKey)) {
      return `The FAQ question "${faq.question}" is duplicated.`;
    }

    faqQuestions.add(questionKey);
  }

  values.benefitRows = benefitRows;
  values.faqs = values.faqs.filter((item) => item.question && item.answer);

  return "";
}

async function getActiveFinancialYear() {
  const existing = await prisma.financialYear.findFirst({
    where: {
      published: true
    },
    orderBy: [
      {
        startsAt: "desc"
      },
      {
        sortOrder: "desc"
      }
    ],
    select: {
      id: true
    }
  });

  if (existing) {
    return existing;
  }

  return prisma.financialYear.upsert({
    where: {
      slug: defaultFinancialYear.slug
    },
    update: {
      label: defaultFinancialYear.label,
      startsAt: new Date(defaultFinancialYear.startsAt),
      endsAt: new Date(defaultFinancialYear.endsAt),
      sortOrder: defaultFinancialYear.sortOrder,
      published: defaultFinancialYear.published
    },
    create: {
      label: defaultFinancialYear.label,
      slug: defaultFinancialYear.slug,
      startsAt: new Date(defaultFinancialYear.startsAt),
      endsAt: new Date(defaultFinancialYear.endsAt),
      sortOrder: defaultFinancialYear.sortOrder,
      published: defaultFinancialYear.published
    },
    select: {
      id: true
    }
  });
}

async function buildUniqueSlug(title: string) {
  const baseSlug = slugify(title);
  let slug = baseSlug || "cover";
  let suffix = 2;

  while (
    await prisma.cover.findUnique({
      where: { slug },
      select: { id: true }
    })
  ) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

function revalidateCoverPaths(slug: string) {
  revalidatePath("/");
  revalidatePath("/schemes");
  revalidatePath(`/schemes/${slug}`);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/schemes");
}

function getRepeatedRows(formData: FormData, key: string) {
  return formData.getAll(key).map((value) => String(value));
}

function optional(value: string) {
  return value || null;
}

function splitLines(value: string) {
  return value
    .split("\n")
    .map((line) => cleanText(line))
    .filter(Boolean);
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

function cleanMultilineText(value: string) {
  return value
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}

function cleanUrlLikeValue(value: string) {
  return value.trim().replace(/\s/g, "%20");
}

function isSafeUrlOrPath(value: string) {
  if (value.startsWith("/")) {
    return !value.startsWith("//");
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return !value.includes(":");
  }
}
