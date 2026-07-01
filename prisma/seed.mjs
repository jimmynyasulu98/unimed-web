import { scryptSync, randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { config as loadEnv } from "dotenv";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  buildBenefitRowsForCover,
  buildCoverDetails,
  buildFaqsForCover,
  defaultCovers,
  defaultFinancialYear
} from "../lib/cover-benefits.mjs";
import { defaultUniversities } from "../lib/universities-data.mjs";

if (!process.env.DATABASE_URL && existsSync(".env")) {
  loadEnv();
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Provide it before running `npm run db:seed`.");
}

console.log(`Seeding database: ${describeDatabaseUrl(databaseUrl)}`);

const prisma = createPrismaClient(databaseUrl);

const universities = defaultUniversities;

const covers = defaultCovers;

const announcements = [
 
  {
    title: "Notice for new service providers",
    slug: "notice-for-new-service-providers",
    category: "SERVICE_PROVIDERS",
    publishedAt: new Date("2024-01-15"),
    excerpt:
      "We are pleased to announce the addition of new service providers. Find the attached document for more details.",
    documentUrl: "/uploads/documents/Central Region Service Providers.pdf"
  },
  {
    title: "Adjustments of UNIMED card replacement fees",
    slug: "adjustments-of-unimed-card-replacement-fees",
    category: "NOTICES",
    publishedAt: new Date("2024-01-13"),
    excerpt:
      "The UNIMED Board has approved card replacement fee adjustments effective 1st April 2024.",
  },
  {
    title: "Reminder: Update your member information",
    slug: "reminder-update-your-member-information",
    category: "MEMBER_UPDATES",
    publishedAt: new Date("2024-05-20"),
    excerpt:
      "Keep your contact details up to date to ensure you receive important communications and benefits information."
  },
 
 
  {
    title: "Update on provider accreditation",
    slug: "update-on-provider-accreditation",
    category: "SERVICE_PROVIDERS",
    publishedAt: new Date("2024-02-28"),
    excerpt:
      "List of accredited healthcare providers has been updated. Download the latest provider list for your reference.",
    documentUrl: "/uploads/documents/Central Region Service Providers.pdf"
  }
];

// Gallery photos are stored in the Event model so they can be managed from /dashboard/gallery.
const galleryItems = [
  {
    title: "UNIMED member accessing medical services",
    slug: "unimed-member-accessing-medical-services",
    category: "MEMBER_SERVICES",
    startsAt: new Date("2024-05-15"),
    imageUrl: "/uploads/images/UNIMA-CONNECT-WITH-EXCELLENCE-528.jpg",
    altText: "Healthcare worker consulting a member at a desk"
  },
  {
    title: "LUANAR NRC campus students waiting for medical services",
    slug: "luanar-nrc-campus-students-waiting-for-medical-services",
    category: "STUDENT_COVER",
    startsAt: new Date("2024-05-10"),
    imageUrl: "/uploads/images/nrc-students-at-clinic.jpg",
    altText: "Students gathered outside near a clinic sign"
  },
  {
    title: "A proud retiree under UNIMED cover",
    slug: "a-proud-retiree-under-unimed-cover",
    category: "RETIREES",
    startsAt: new Date("2024-04-28"),
    imageUrl: "/uploads/images/retiree.jpg",
    altText: "Retired member standing confidently near an office"
  },
  {
    title: "Member consultation at UNIMED office",
    slug: "member-consultation-at-unimed-office",
    category: "MEMBER_SERVICES",
    startsAt: new Date("2024-04-22"),
    imageUrl:
      "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=900&q=80",
    altText: "Nurse consulting a patient at a clinic desk"
  },
  {
    title: "UNIMED awareness session with university students",
    slug: "unimed-awareness-session-with-university-students",
    category: "UNIVERSITY_OUTREACH",
    startsAt: new Date("2024-03-20"),
    imageUrl: "/uploads/images/unima-ghall-slider.jpg",
    altText: "University students gathered for an awareness session"
  }
];

const downloads = [
  ["Covers, Benefits and Exclusions", "covers-benefits-and-exclusions", "Summary of benefits, exclusions and important scheme information.", "MEMBER_GUIDES"],
  ["Staff Registration Form", "staff-registration-form", "Registration form for UNIMED staff members.", "REGISTRATION"],
  ["Student Registration Form", "student-registration-form", "Registration form for UNIMED student members.", "REGISTRATION"],
  ["Dependent Amendment Form", "dependent-amendment-form", "Form to add, update or remove dependants.", "REGISTRATION"],
  ["Staff Card Replacement Form", "staff-card-replacement-form", "Request form for replacement of staff membership card.", "REGISTRATION"],
  ["Student Card Replacement Form", "student-card-replacement-form", "Request form for replacement of student membership card.", "REGISTRATION"],
  ["Northern Region Service Providers", "northern-region-service-providers", "List of accredited healthcare providers in the Northern Region.", "PROVIDER_LISTS"],
  ["Central Region Service Providers", "central-region-service-providers", "List of accredited healthcare providers in the Central Region.", "PROVIDER_LISTS"],
  ["Southern Region Service Providers", "southern-region-service-providers", "List of accredited healthcare providers in the Southern Region.", "PROVIDER_LISTS"]
].map(([title, slug, description, category], index) => ({
  title,
  slug,
  description,
  category,
  fileType: "PDF",
  href: getDefaultDownloadHref(slug),
  sortOrder: index + 1
}));

const aboutBenefits = [
  {
    title: "No Drug Brand Restrictions",
    text: "All drug brands are covered. Please refer to the UNIMED exclusions for details on excluded treatments.",
    icon: "Stethoscope"
  },
  {
    title: "Flexibility",
    text: "The in-house arrangement provides a flexible environment for the scheme's operations and ease of interaction between the scheme and its members. Special consideration is given to members with special needs.",
    icon: "Activity"
  },
  {
    title: "Commitment to Customer Service",
    text: "The Scheme is dedicated to customer service and is accessible 24/7 using various means of communication to ensure uninterrupted service delivery to members. Please see our contacts page.",
    icon: "ShieldCheck"
  },
  {
    title: "Commitment to Service Improvement",
    text: "The Scheme has a comprehensive data management system that informs continuous quality improvement.",
    icon: "TrendingUp"
  },
  {
    title: "Your healthcare is our core responsibility",
    text: "UNIMED solely exists to provide healthcare services to its members.",
    icon: "Stethoscope"
  },
  {
    title: "Lower Cost of Healthcare",
    text: "Being in-house and not-for-profit, UNIMED provides high-quality healthcare services at lower premiums.",
    icon: "Banknote"
  }
].map((benefit, index) => ({
  ...benefit,
  sortOrder: index + 1,
  published: true
}));

function getDefaultDownloadHref(slug) {
  const hrefs = {
    "covers-benefits-and-exclusions": "/documents/Covers-Benefits-Exclusions.pdf",
    "staff-registration-form": "/documents/Staff%20Registration%20Form.pdf",
    "student-registration-form": "/documents/Student%20Registration%20Form.pdf",
    "dependent-amendment-form": "/documents/Dependent%20Amendment%20Form.pdf",
    "staff-card-replacement-form": "/documents/Card%20Replacement%20Form.pdf",
    "student-card-replacement-form": "/documents/Card%20Replacement%20Form.pdf",
    "northern-region-service-providers": "/documents/Northern%20Region%20Service%20Providers.pdf",
    "central-region-service-providers": "/documents/Central%20Region%20Service%20Providers.pdf",
    "southern-region-service-providers": "/documents/Southern%20Region%20Service%20Providers.pdf"
  };

  return hrefs[slug] || `/downloads#${slug}`;
}

const southernServiceProviders = [
  ["AC Opticals", "Blantyre", "LIMIT", "Optics", "-", ["OPTICAL"], "Private", true, true, true],
  ["Adventist Health Services", "Blantyre", "FULL", "General OPD", "-", ["HOSPITAL"], "Private", true, true, false],
  ["Assalam Clinic", "Mangochi", "FULL", "General OPD", "-", ["HOSPITAL"], "Private", true, true, false],
  ["Blantyre Adventist", "Blantyre", "EIGHTY_FIVE", "General and Specialised OPD and Inpatient, Dentistry", "Paediatrics Cardiology; Surgery; Obstetrics and Gynaecology", ["HOSPITAL", "DENTAL"], "Private", true, false, false],
  ["BLM Clinics", "All Districts", "FULL", "General OPD", "-", ["HOSPITAL"], "Private", true, true, true],
  ["UNIMA Clinic", "Zomba", "FULL", "General OPD", "-", ["HOSPITAL"], "University", true, true, true],
  ["Chitawira Pvt Hospital", "Blantyre", "EIGHTY_FIVE", "General OPD and Inpatient", "Urology", ["HOSPITAL"], "Private", true, true, false],
  ["Bico-Clear Sight Opticals", "Zomba, Mangochi, Blantyre", "LIMIT", "Optics", "Optics", ["OPTICAL"], "Private", true, true, true],
  ["Dr. S. Kamponeni Clinic", "Blantyre", "EIGHTY_FIVE", "Radiology services: Scans and X-rays", "Radiology interpretations", ["DIAGNOSTICS"], "Private", true, true, true],
  ["Eye Care Central", "Blantyre", "EIGHTY_FIVE", "Ophthalmology and Optics", "Ophthalmology", ["OPTICAL"], "Private", true, true, false],
  ["Hope Med Clinic Kachere Rehabilitation", "Zomba", "FULL", "General OPD", "-", ["HOSPITAL"], "Private", true, true, false],
  ["KUHeS (COM) Dispensary", "Blantyre", "FULL", "General OPD", "-", ["HOSPITAL"], "University", true, true, true],
  ["KUHeS Mount Pleasant Clinic", "Blantyre", "EIGHTY_FIVE", "General and Specialised OPD", "Neurology; Cardiology; Chemical Pathology; Internal Medicine; Obstetrics and Gynaecology", ["HOSPITAL"], "University", true, false, false],
  ["KUHeS (COM) Campus Clinic", "Blantyre", "FULL", "General OPD", "-", ["HOSPITAL"], "University", true, true, true],
  ["KUHeS Physiotherapy", "Blantyre", "EIGHTY_FIVE", "Physiotherapy", "Physiotherapy", ["HOSPITAL"], "University", true, false, false],
  ["Limbe Diagnostics", "Limbe", "FULL", "General OPD", "-", ["DIAGNOSTICS"], "Private", true, true, false],
  ["Malamulo Day Clinic-Mina House Limbe", "Blantyre", "FULL", "General OPD", "-", ["HOSPITAL"], "Private", true, true, true],
  ["Malamulo Mission Hospital", "Thyolo", "FULL", "General and Specialised OPD and Inpatient; Dentistry", "Paediatrics; Internal medicine; Family medicine", ["HOSPITAL", "DENTAL"], "CHAM", true, true, true],
  ["Malmed Clinics", "Zomba, Blantyre", "FULL", "General OPD", "-", ["HOSPITAL"], "Private", true, true, false],
  ["MASM Medi Clinics", "Blantyre, Zomba, Chiradzulu", "EIGHTY_FIVE", "General OPD and Inpatient", "-", ["HOSPITAL"], "Private", true, true, false],
  ["Malamulo Mission Hospital Specialist", "Thyolo and Limbe", "FULL", "General OPD and Inpatient, Dentistry", "Dentistry; Surgery", ["HOSPITAL", "DENTAL"], "CHAM", true, true, true],
  ["Premier Specialist", "Blantyre, Zomba", "EIGHTY_FIVE", "Skin, Ophthalmology and Optics", "Skin; Ophthalmology", ["HOSPITAL", "OPTICAL"], "Private", true, true, false],
  ["MASM Medi Clinics", "Zomba, Blantyre", "EIGHTY_FIVE", "General OPD and Inpatient", "-", ["HOSPITAL"], "Private", true, true, false],
  ["Mlambe Mission Hospital", "Blantyre", "FULL", "General OPD and Inpatient", "Gynaecology", ["HOSPITAL"], "CHAM", true, true, true],
  ["Mothercolombo Pvt-Kameza", "Blantyre", "FULL", "General OPD", "-", ["HOSPITAL"], "Private", true, true, true],
  ["Mwaiwathu Private Hospital", "Blantyre", "EIGHTY_FIVE", "General and Specialised OPD and Inpatient", "Internal medicine; Surgery; Chest Medicine; Obstetrics and Gynaecology; Clinical Psychology; Psychiatry; Dermatology; Nephrology; Neurology; ENT; Ophthalmology", ["HOSPITAL"], "Private", true, false, false],
  ["Penya Optical Centre - OCH", "Blantyre", "LIMIT", "Optics", "Optics", ["OPTICAL"], "Private", true, true, true],
  ["Pharmacare Pharmacies", "Blantyre", "EIGHTY_FIVE", "Acute and chronic medications", "-", ["PHARMACY"], "Private", true, true, true],
  ["Pirimiti Mission Hospital", "Zomba", "FULL", "General OPD and Inpatient", "-", ["HOSPITAL"], "CHAM", true, true, true],
  ["MUBAS Clinic", "Blantyre", "FULL", "General OPD", "-", ["HOSPITAL"], "University", true, true, true],
  ["Prosight Eye Clinic", "Blantyre", "EIGHTY_FIVE", "Ophthalmology", "Ophthalmology and Optics", ["OPTICAL"], "Private", true, true, false],
  ["Queen Elizabeth Central", "Blantyre", "FULL", "General and Specialised OPD and Inpatient", "Dentistry; Dermatology; Emergency medicine; Family and Internal Medicine; Neurology; Obs and Gynae; Ophthalmology; Orthopaedics; Pathology; Paediatrics; Physiotherapy; Psychiatry; Oncology; Surgery; Urology", ["HOSPITAL", "DENTAL"], "Government", true, true, true],
  ["Queen Elizabeth Central CT Scan", "Blantyre", "FULL", "CT scan", "-", ["DIAGNOSTICS"], "Government", true, true, true],
  ["Queen Elizabeth Central ENT", "Blantyre", "FULL", "ENT", "ENT", ["HOSPITAL"], "Government", true, true, true],
  ["Shalom Dental", "Blantyre", "EIGHTY_FIVE", "Dental", "Dentistry and Orthodontics", ["DENTAL"], "Private", true, true, false],
  ["St Luke's Mission Hospital", "Zomba", "FULL", "General OPD and Inpatient", "-", ["HOSPITAL"], "CHAM", true, true, true],
  ["St Martin Mission Hospital", "Mangochi", "FULL", "General OPD and Inpatient", "-", ["HOSPITAL"], "CHAM", true, true, true],
  ["World Wide Diagnostics", "Blantyre", "EIGHTY_FIVE", "Radiology: scans and x-rays", "-", ["DIAGNOSTICS"], "Private", true, true, false],
  ["Zomba Central", "Zomba", "FULL", "General and Specialised OPD and Inpatient", "Obs & Gynae; Surgery; Urology; Medicine; Paediatrics; Neurosurgery", ["HOSPITAL"], "Government", true, true, true],
  ["Zomba City Private Clinic", "Zomba", "EIGHTY_FIVE", "General OPD, Dentistry", "-", ["HOSPITAL", "DENTAL"], "Private", true, true, false]
].map(([name, district, cover, services, specializedServices, serviceTypes, ownership, acceptsCompZikomoCompEx, acceptsStandardAbaleStandardEx, acceptsStudent]) => ({
  name,
  slug: slugify(`${name}-SOUTHERN-${district}-${services}`),
  region: "SOUTHERN",
  district,
  cover,
  services,
  specializedServices: specializedServices === "-" ? null : specializedServices,
  serviceTypes,
  ownership,
  acceptsCompZikomoCompEx,
  acceptsStandardAbaleStandardEx,
  acceptsStudent
}));

const centralServiceProviders = [
  ["ABC Hearing Clinic", "Lilongwe", "EIGHTY_FIVE", "Audiology", "Audiology", ["HOSPITAL"], "Private", true, true, true],
  ["ABC Clinic", "Lilongwe", "EIGHTY_FIVE", "General OPD and Inpatient", "Audiology; Dentistry; Ophthalmology; Gynaecology; Paediatrician; Internal and Family Medicine", ["HOSPITAL", "DENTAL", "OPTICAL"], "Private", true, false, false],
  ["AC Opticals", "Lilongwe", "LIMIT", "Optics", "-", ["OPTICAL"], "Private", true, true, true],
  ["BLM Clinics", "All Districts", "FULL", "General OPD", "-", ["HOSPITAL"], "Private", true, true, true],
  ["Bico-Clear Sight Opticals", "Lilongwe", "LIMIT", "Optics", "-", ["OPTICAL"], "Private", true, true, true],
  ["Bunda College Clinic", "Lilongwe", "FULL", "General OPD", "-", ["HOSPITAL"], "University", true, true, true],
  ["Care Africa Diagnostics", "Lilongwe", "EIGHTY_FIVE", "MRI", "-", ["DIAGNOSTICS"], "Private", true, true, true],
  ["City Centre Clinic", "Lilongwe", "EIGHTY_FIVE", "General OPD and Inpatient", "Urology (Bladder, Kidney, Prostate)", ["HOSPITAL"], "Private", true, false, false],
  ["CMED", "Lilongwe", "EIGHTY_FIVE", "Radiology services (Scans and X-rays) and Laboratory services", "-", ["DIAGNOSTICS"], "Private", true, true, false],
  ["Xroads Health (Xroads and Gateway Mall)", "Lilongwe", "EIGHTY_FIVE", "Dental", "-", ["DENTAL"], "Private", true, false, false],
  ["Daeyang Luke Mission Hospital", "Lilongwe", "FULL", "General OPD and Inpatient", "Gynaecology; Paediatrics; Internal Medicine; Family Medicine", ["HOSPITAL"], "CHAM", true, true, true],
  ["David Livingstone Memorial Clinic", "Lilongwe", "FULL", "General OPD", "-", ["HOSPITAL"], "University", true, true, true],
  ["Discovery Med Clinic", "Lilongwe", "EIGHTY_FIVE", "General OPD", "Chest Medicine; Cardiology", ["HOSPITAL"], "Private", true, false, false],
  ["Good Hope Private Clinic", "Lilongwe", "EIGHTY_FIVE", "General OPD and Inpatient", "Gynaecology; Urology; Orthopaedics; Paediatrics; ENT; Obs and Gynae; Dermatology; Neurologist; Dental; Oncology", ["HOSPITAL", "DENTAL"], "Private", true, false, false],
  ["Kamuzu Central Hospital", "Lilongwe", "FULL", "General and Specialised OPD and Inpatient", "Urology; ENT; Ophthalmology; Orthopaedics; Nephrology; Physiotherapy; Surgery; Internal and Family medicine; Cardiology", ["HOSPITAL"], "Government", true, true, true],
  ["Lilongwe Institute of Neurosurgery and Orthopedics", "Lilongwe", "EIGHTY_FIVE", "Orthopedics, Neurosurgery, Radiology (including MRI and CT scan)", "Orthopedics; Neurosurgery", ["HOSPITAL", "DIAGNOSTICS"], "Private", true, true, false],
  ["Likuni Mission Hospital", "Lilongwe", "FULL", "General OPD and Inpatient", "-", ["HOSPITAL"], "CHAM", true, true, true],
  ["Lions Sight First", "Lilongwe", "LIMIT", "Ophthalmology and Optics", "-", ["OPTICAL"], "Government", true, true, true],
  ["Lilongwe Adventist Hospital", "Lilongwe", "EIGHTY_FIVE", "General and Specialised OPD and Inpatient", "Surgery; Ophthalmology; Nutritionist; Dentistry and Orthodontics; Orthopedics; Gynaecologist; Optics", ["HOSPITAL", "DENTAL", "OPTICAL"], "Private", true, false, false],
  ["Lilongwe Pvt Clinic", "Lilongwe", "EIGHTY_FIVE", "General OPD and Inpatient", "-", ["HOSPITAL"], "Private", true, false, false],
  ["MASM Medi Clinics", "Lilongwe", "EIGHTY_FIVE", "General OPD and Inpatient", "-", ["HOSPITAL"], "Private", true, true, false],
  ["Natural Resources Clinic", "Lilongwe", "FULL", "General OPD", "-", ["HOSPITAL"], "University", true, true, true],
  ["Partners in Hope", "Lilongwe", "EIGHTY_FIVE", "General OPD and Inpatient", "Family and Internal medicine; General surgery; Physiotherapy; Audiology; Gynaecology; HIV Care", ["HOSPITAL"], "Private", true, true, false],
  ["Pharmacare Pharmacies", "Lilongwe", "EIGHTY_FIVE", "Acute and chronic medications", "-", ["PHARMACY"], "Private", true, true, true],
  ["Prosight Eye Clinic", "Lilongwe", "EIGHTY_FIVE", "Ophthalmology; Optics", "-", ["OPTICAL"], "Private", true, false, false],
  ["Spring Valley Pvt Hospital", "Lilongwe", "EIGHTY_FIVE", "General OPD", "Oncology; Gynaecology; Paediatrics", ["HOSPITAL"], "Private", true, false, false],
  ["St Gabriel Mission Hospital", "Lilongwe", "FULL", "General OPD and Inpatient", "-", ["HOSPITAL"], "CHAM", true, true, true],
  ["The Clinic", "Lilongwe", "EIGHTY_FIVE", "General OPD", "-", ["HOSPITAL"], "Private", true, true, false],
  ["Uromed", "Lilongwe", "EIGHTY_FIVE", "General OPD and Inpatient", "Urology", ["HOSPITAL"], "Private", true, false, false],
  ["Xroads Health (Xroads and Gateway Mall Dental)", "Lilongwe", "EIGHTY_FIVE", "Dental", "-", ["DENTAL"], "Private", true, false, false]
].map(([name, district, cover, services, specializedServices, serviceTypes, ownership, acceptsCompZikomoCompEx, acceptsStandardAbaleStandardEx, acceptsStudent]) => ({
  name,
  slug: slugify(`${name}-CENTRAL-${district}-${services}`),
  region: "CENTRAL",
  district,
  cover,
  services,
  specializedServices: specializedServices === "-" ? null : specializedServices,
  serviceTypes,
  ownership,
  acceptsCompZikomoCompEx,
  acceptsStandardAbaleStandardEx,
  acceptsStudent
}));

const northernServiceProviders = [
  ["BLM Clinics", "All Districts", "FULL", "General OPD", "-", ["HOSPITAL"], "Private", true, true, true],
  ["MASM Medi Clinics", "Mzuzu", "EIGHTY_FIVE", "General OPD and Inpatient", "-", ["HOSPITAL"], "Private", true, true, false],
  ["Mzuzu Central Hospital", "Mzuzu", "FULL", "General and Specialised OPD and Inpatient", "Rheumatology; Orthopaedic; Internal Medicine; Surgery; Obstetrics and Gynae clinic; Paediatrics; Specialised Dentistry; Physiotherapy; Prosthetics", ["HOSPITAL", "DENTAL"], "Government", true, true, true],
  ["Pharmacare Pharmacies", "Mzuzu", "EIGHTY_FIVE", "Acute and chronic medications", "-", ["PHARMACY"], "Private", true, true, true],
  ["St Johns Hospital", "Mzuzu", "FULL", "General OPD and Inpatient", "-", ["HOSPITAL"], "CHAM", true, true, true],
  ["St. John of God Mental Hospital", "Mzuzu", "FULL", "Mental Health", "Mental Health", ["HOSPITAL"], "CHAM", true, true, true]
].map(([name, district, cover, services, specializedServices, serviceTypes, ownership, acceptsCompZikomoCompEx, acceptsStandardAbaleStandardEx, acceptsStudent]) => ({
  name,
  slug: slugify(`${name}-NORTHERN-${district}-${services}`),
  region: "NORTHERN",
  district,
  cover,
  services,
  specializedServices: specializedServices === "-" ? null : specializedServices,
  serviceTypes,
  ownership,
  acceptsCompZikomoCompEx,
  acceptsStandardAbaleStandardEx,
  acceptsStudent
}));

const serviceProviders = [
  ...southernServiceProviders,
  ...centralServiceProviders,
  ...northernServiceProviders
];

try {
  await main();
  console.log("Seed completed successfully.");
} catch (error) {
  handleSeedError(error);
} finally {
  await prisma.$disconnect();
}

async function main() {
  const universityRecords = [];
  const activeFinancialYear = await prisma.financialYear.upsert({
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
    }
  });

  for (const university of universities) {
    universityRecords.push(
      await prisma.university.upsert({
        where: { slug: university.slug },
        update: university,
        create: university
      })
    );
  }

  const coverRecords = [];

  for (const cover of covers) {
    const coverData = {
      ...cover,
      ...buildCoverDetails(cover)
    };

    coverRecords.push(
      await prisma.cover.upsert({
        where: { slug: cover.slug },
        update: coverData,
        create: coverData
      })
    );
  }

  for (const cover of coverRecords) {
    const benefitRows = buildBenefitRowsForCover(cover.slug);
    const faqs = buildFaqsForCover(cover.slug);

    for (const [index, benefit] of benefitRows.entries()) {
      await prisma.coverBenefit.upsert({
        where: {
          coverId_financialYearId_category: {
            coverId: cover.id,
            financialYearId: activeFinancialYear.id,
            category: benefit.category
          }
        },
        update: {
          ...benefit,
          sortOrder: index + 1
        },
        create: {
          ...benefit,
          coverId: cover.id,
          financialYearId: activeFinancialYear.id,
          sortOrder: index + 1
        }
      });
    }

    await prisma.coverBenefit.deleteMany({
      where: {
        coverId: cover.id,
        financialYearId: null
      }
    });

    for (const [index, faq] of faqs.entries()) {
      await prisma.coverFaq.upsert({
        where: {
          coverId_question: {
            coverId: cover.id,
            question: faq.question
          }
        },
        update: {
          ...faq,
          sortOrder: index + 1
        },
        create: {
          ...faq,
          coverId: cover.id,
          sortOrder: index + 1
        }
      });
    }
  }

  for (const university of universityRecords) {
    for (const cover of coverRecords) {
      await prisma.universityCover.upsert({
        where: {
          universityId_coverId: {
            universityId: university.id,
            coverId: cover.id
          }
        },
        update: {},
        create: {
          universityId: university.id,
          coverId: cover.id
        }
      });
    }
  }

  for (const announcement of announcements) {
    await prisma.announcement.upsert({
      where: { slug: announcement.slug },
      update: announcement,
      create: announcement
    });
  }

  for (const event of galleryItems) {
    await prisma.event.upsert({
      where: { slug: event.slug },
      update: event,
      create: event
    });
  }

  for (const download of downloads) {
    await prisma.download.upsert({
      where: { slug: download.slug },
      update: {
        title: download.title,
        slug: download.slug,
        description: download.description,
        category: download.category,
        fileType: download.fileType,
        sortOrder: download.sortOrder
      },
      create: download
    });
  }

  for (const benefit of aboutBenefits) {
    const existing = await prisma.aboutBenefit.findFirst({
      where: { title: benefit.title },
      select: { id: true }
    });

    if (existing) {
      await prisma.aboutBenefit.update({
        where: { id: existing.id },
        data: benefit
      });
    } else {
      await prisma.aboutBenefit.create({
        data: benefit
      });
    }
  }

  await prisma.serviceProvider.updateMany({
    where: {
      OR: [
        {
          region: "SOUTHERN",
          slug: {
            notIn: southernServiceProviders.map((provider) => provider.slug)
          }
        },
        {
          region: "CENTRAL",
          slug: {
            notIn: centralServiceProviders.map((provider) => provider.slug)
          }
        },
        {
          region: "NORTHERN",
          slug: {
            notIn: northernServiceProviders.map((provider) => provider.slug)
          }
        }
      ]
    },
    data: {
      published: false
    }
  });

  for (const provider of serviceProviders) {
    await prisma.serviceProvider.upsert({
      where: {
        slug_region_district: {
          slug: provider.slug,
          region: provider.region,
          district: provider.district
        }
      },
      update: provider,
      create: provider
    });
  }

  await seedAdminUser();
}

async function seedAdminUser() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn("Skipping admin seed: SEED_ADMIN_EMAIL or SEED_ADMIN_PASSWORD is missing.");
    return;
  }

  await prisma.user.upsert({
    where: { email },
    update: {
      role: "ADMIN",
      status: "ACTIVE"
    },
    create: {
      email,
      name: "UNIMED Admin",
      passwordHash: hashPassword(password),
      role: "ADMIN",
      status: "ACTIVE",
      emailVerifiedAt: new Date()
    }
  });
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");

  return `scrypt:${salt}:${hash}`;
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function describeDatabaseUrl(value) {
  try {
    const url = new URL(value);
    return `${url.protocol}//${url.hostname}:${url.port || "5432"}${url.pathname}`;
  } catch {
    return "unparseable DATABASE_URL";
  }
}

function createPrismaClient(value) {
  if (value.startsWith("prisma+postgres://")) {
    return new PrismaClient({
      accelerateUrl: value
    });
  }

  return new PrismaClient({
    adapter: new PrismaPg({
      connectionString: value,
      connectionTimeoutMillis: 30_000,
      idleTimeoutMillis: 10_000,
      max: 1
    })
  });
}

function handleSeedError(error) {
  if (
    error?.code === "P2021" ||
    error?.meta?.driverAdapterError?.cause?.kind === "TableDoesNotExist"
  ) {
    const table =
      error?.meta?.table ||
      error?.meta?.driverAdapterError?.cause?.table ||
      "a required table";

    console.error(`Seed failed: ${table} does not exist in this database.`);
    console.error(
      "Run migrations against this same DATABASE_URL before seeding: npx prisma migrate deploy"
    );
    process.exitCode = 1;
    return;
  }

  throw error;
}
