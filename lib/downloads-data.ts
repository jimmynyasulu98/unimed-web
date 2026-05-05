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
  description: string;
  category: DownloadCategory;
  fileType: "PDF";
  href: string;
};

export const downloadItems: DownloadItem[] = [
  {
    title: "Covers, Benefits and Exclusions",
    description:
      "Summary of benefits, exclusions and important scheme information.",
    category: "Member Guides",
    fileType: "PDF",
    href: "/downloads#covers-benefits-and-exclusions"
  },
  {
    title: "Staff Registration Form",
    description: "Registration form for UNIMED staff members.",
    category: "Registration",
    fileType: "PDF",
    href: "/downloads#staff-registration-form"
  },
  {
    title: "Student Registration Form",
    description: "Registration form for UNIMED student members.",
    category: "Registration",
    fileType: "PDF",
    href: "/downloads#student-registration-form"
  },
  {
    title: "Dependent Amendment Form",
    description: "Form to add, update or remove dependants.",
    category: "Registration",
    fileType: "PDF",
    href: "/downloads#dependent-amendment-form"
  },
  {
    title: "Staff Card Replacement Form",
    description: "Request form for replacement of staff membership card.",
    category: "Registration",
    fileType: "PDF",
    href: "/downloads#staff-card-replacement-form"
  },
  {
    title: "Student Card Replacement Form",
    description: "Request form for replacement of student membership card.",
    category: "Registration",
    fileType: "PDF",
    href: "/downloads#student-card-replacement-form"
  },
  {
    title: "Northern Region Service Providers",
    description:
      "List of accredited healthcare providers in the Northern Region.",
    category: "Provider Lists",
    fileType: "PDF",
    href: "/downloads#northern-region-service-providers"
  },
  {
    title: "Central Region Service Providers",
    description:
      "List of accredited healthcare providers in the Central Region.",
    category: "Provider Lists",
    fileType: "PDF",
    href: "/downloads#central-region-service-providers"
  },
  {
    title: "Southern Region Service Providers",
    description:
      "List of accredited healthcare providers in the Southern Region.",
    category: "Provider Lists",
    fileType: "PDF",
    href: "/downloads#southern-region-service-providers"
  }
];

export const providerListDownloads = downloadItems.filter(
  (item) => item.category === "Provider Lists"
);
