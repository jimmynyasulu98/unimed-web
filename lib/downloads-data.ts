export type DownloadCategory =
  | "Member Guides"
  | "Registration"
  | "Claims"
  | "Provider Lists"
  | "Reports"
  | "Policies"
  | "Newsletters";

export type DownloadItem = {
  title: string;
  slug?: string;
  description: string;
  category: DownloadCategory;
  fileType: string;
  href: string;
};

export const downloadItems: DownloadItem[] = [
  {
    title: "Covers, Benefits and Exclusions",
    description:
      "Summary of benefits, exclusions and important scheme information.",
    category: "Member Guides",
    fileType: "PDF",
    href: "/documents/covers-benefits-exclusions.pdf"
  },
  {
    title: "Staff Registration Form",
    description: "Registration form for UNIMED staff members.",
    category: "Registration",
    fileType: "PDF",
    href: "/documents/staff-registration-form.pdf"
  },
  {
    title: "Student Registration Form",
    description: "Registration form for UNIMED student members.",
    category: "Registration",
    fileType: "PDF",
    href: "/documents/student-registration-form.pdf"
  },
  {
    title: "Dependent Amendment Form",
    description: "Form to add, update or remove dependants.",
    category: "Registration",
    fileType: "PDF",
    href: "/documents/dependent-amendment-form.pdf"
  },
  {
    title: "Staff Card Replacement Form",
    description: "Request form for replacement of staff membership card.",
    category: "Registration",
    fileType: "PDF",
    href: "/documents/staff-card-replacement-form.pdf"
  },
  {
    title: "Student Card Replacement Form",
    description: "Request form for replacement of student membership card.",
    category: "Registration",
    fileType: "PDF",
    href: "/documents/student-card-replacement-form.pdf"
  },
  {
    title: "Northern Region Service Providers",
    description:
      "List of accredited healthcare providers in the Northern Region.",
    category: "Provider Lists",
    fileType: "PDF",
    href: "/documents/northern-region-service-providers.pdf"
  },
  {
    title: "Central Region Service Providers",
    description:
      "List of accredited healthcare providers in the Central Region.",
    category: "Provider Lists",
    fileType: "PDF",
    href: "/documents/central-region-service-providers.pdf"
  },
  {
    title: "Southern Region Service Providers",
    description:
      "List of accredited healthcare providers in the Southern Region.",
    category: "Provider Lists",
    fileType: "PDF",
    href: "/documents/southern-region-service-providers.pdf"
  }
];

export const providerListDownloads = downloadItems.filter(
  (item) => item.category === "Provider Lists"
);
