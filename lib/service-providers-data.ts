export type ProviderRegion =
  | "Southern Region"
  | "Central Region"
  | "Northern Region";

export type ProviderCover = "100%" | "85%" | "Limit";

export type ProviderService = "Hospital" | "Optical" | "Dental" | "Pharmacy" | "Diagnostics";

export type ProviderCoverAccess = {
  compZikomoCompEx: boolean;
  standardAbaleStandardEx: boolean;
  student: boolean;
};

export type ServiceProvider = {
  name: string;
  region: ProviderRegion;
  district: string;
  cover: ProviderCover;
  services: string;
  specializedServices?: string | null;
  serviceTypes: ProviderService[];
  ownership: string;
  coverAccess: ProviderCoverAccess;
};

export const serviceProviderPdfLinks: Record<ProviderRegion, string> = {
  "Southern Region": "/wp-content/uploads/2024/12/Southen-Region-Service-Providers-2024-2025.pdf",
  "Central Region": "/wp-content/uploads/2024/12/Central-Region-Service-Providers-2024-2025.pdf",
  "Northern Region": "/wp-content/uploads/2024/12/Northern-Region-Service-Provider-2024-2025.pdf"
};

export const serviceProviders: ServiceProvider[] = [
  {
    name: "AC Opticals",
    region: "Southern Region",
    district: "Blantyre",
    cover: "Limit",
    services: "Optics",
    serviceTypes: ["Optical"],
    ownership: "Private",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: true
    }
  },
  {
    name: "Adventist Health Services",
    region: "Southern Region",
    district: "Blantyre",
    cover: "100%",
    services: "General OPD",
    serviceTypes: ["Hospital"],
    ownership: "Private",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: false
    }
  },
  {
    name: "Blantyre Adventist",
    region: "Southern Region",
    district: "Blantyre",
    cover: "85%",
    services: "General and specialised OPD, inpatient, dentistry",
    serviceTypes: ["Hospital", "Dental"],
    ownership: "Private",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: false,
      student: false
    }
  },
  {
    name: "BLM Clinics",
    region: "Southern Region",
    district: "All Districts",
    cover: "100%",
    services: "General OPD",
    serviceTypes: ["Hospital"],
    ownership: "Private",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: true
    }
  },
  {
    name: "UNIMA Clinic",
    region: "Southern Region",
    district: "Zomba",
    cover: "100%",
    services: "General OPD",
    serviceTypes: ["Hospital"],
    ownership: "University",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: true
    }
  },
  {
    name: "Malamulo Mission Hospital",
    region: "Southern Region",
    district: "Thyolo",
    cover: "100%",
    services: "OPD, inpatient, dentistry",
    serviceTypes: ["Hospital", "Dental"],
    ownership: "CHAM",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: true
    }
  },
  {
    name: "ABC Hearing Clinic",
    region: "Central Region",
    district: "Lilongwe",
    cover: "85%",
    services: "Audiology and hearing aids",
    serviceTypes: ["Hospital"],
    ownership: "Private",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: true
    }
  },
  {
    name: "ABC Clinic",
    region: "Central Region",
    district: "Lilongwe",
    cover: "85%",
    services: "OPD, inpatient, audiology, dentistry, ophthalmology",
    serviceTypes: ["Hospital", "Dental", "Optical"],
    ownership: "Private",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: false,
      student: false
    }
  },
  {
    name: "AC Opticals",
    region: "Central Region",
    district: "Lilongwe",
    cover: "Limit",
    services: "Optics",
    serviceTypes: ["Optical"],
    ownership: "Private",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: true
    }
  },
  {
    name: "Bunda College Clinic",
    region: "Central Region",
    district: "Lilongwe",
    cover: "100%",
    services: "General OPD",
    serviceTypes: ["Hospital"],
    ownership: "University",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: true
    }
  },
  {
    name: "Care Africa Diagnostics",
    region: "Central Region",
    district: "Lilongwe",
    cover: "85%",
    services: "MRI",
    serviceTypes: ["Diagnostics"],
    ownership: "Private",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: true
    }
  },
  {
    name: "Kamuzu Central Hospital",
    region: "Central Region",
    district: "Lilongwe",
    cover: "100%",
    services: "OPD, inpatient, oncology, surgery, dental",
    serviceTypes: ["Hospital", "Dental"],
    ownership: "Government",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: true
    }
  },
  {
    name: "Likuni Mission Hospital",
    region: "Central Region",
    district: "Lilongwe",
    cover: "100%",
    services: "General OPD and inpatient",
    serviceTypes: ["Hospital"],
    ownership: "CHAM",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: true
    }
  },
  {
    name: "Xroads Health",
    region: "Central Region",
    district: "Lilongwe",
    cover: "85%",
    services: "Dental",
    serviceTypes: ["Dental"],
    ownership: "Private",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: false,
      student: false
    }
  },
  {
    name: "BLM Clinics",
    region: "Northern Region",
    district: "All Districts",
    cover: "100%",
    services: "General OPD",
    serviceTypes: ["Hospital"],
    ownership: "Private",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: true
    }
  },
  {
    name: "MASM Medi Clinics",
    region: "Northern Region",
    district: "Mzuzu",
    cover: "85%",
    services: "General OPD and inpatient",
    serviceTypes: ["Hospital"],
    ownership: "Private",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: false
    }
  },
  {
    name: "Mzuzu Central Hospital",
    region: "Northern Region",
    district: "Mzuzu",
    cover: "100%",
    services: "General and specialised OPD and inpatient",
    serviceTypes: ["Hospital", "Dental"],
    ownership: "Government",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: true
    }
  },
  {
    name: "Pharmacare Pharmacies",
    region: "Northern Region",
    district: "Mzuzu",
    cover: "85%",
    services: "Acute and chronic medications",
    serviceTypes: ["Pharmacy"],
    ownership: "Private",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: true
    }
  },
  {
    name: "St Johns Hospital",
    region: "Northern Region",
    district: "Mzuzu",
    cover: "100%",
    services: "General OPD and inpatient",
    serviceTypes: ["Hospital"],
    ownership: "CHAM",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: true
    }
  },
  {
    name: "St. John of God Mental Hospital",
    region: "Northern Region",
    district: "Mzuzu",
    cover: "100%",
    services: "Mental health",
    serviceTypes: ["Hospital"],
    ownership: "CHAM",
    coverAccess: {
      compZikomoCompEx: true,
      standardAbaleStandardEx: true,
      student: true
    }
  }
];
