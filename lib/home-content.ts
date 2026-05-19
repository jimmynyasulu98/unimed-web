export type HomeUniversity = {
  abbr: string;
  name: string;
  slug: string;
  logo: string | null;
};

export type HomeScheme = {
  title: string;
  slug: string;
  text: string;
};

export type HomeAnnouncement = {
  title: string;
  slug: string;
  excerpt: string;
  date: string;
};

export type HomeDirector = {
  imageUrl: string;
  name: string;
  remark: string;
  role: string;
  title: string;
};

export type HomeDepartment = {
  email: string;
  iconKey: "medical" | "accounts" | "information";
  image: string;
  text: string;
  title: string;
};

export type HomeFaq = {
  content: string[];
  title: string;
};

export type HomeContentSettings = {
  departments: HomeDepartment[];
  director: HomeDirector;
  faqs: HomeFaq[];
};

export const defaultHomeUniversities: HomeUniversity[] = [
  {
    abbr: "UNIMA",
    name: "University of Malawi",
    slug: "unima",
    logo: "/new_UnimaLogo.png"
  },
  {
    abbr: "LUANAR",
    name: "Lilongwe University of Agriculture and Natural Resources",
    slug: "luanar",
    logo: "/logos/Bunda.jpg"
  },
  {
    abbr: "MUBAS",
    name: "Malawi University of Business and Applied Sciences",
    slug: "mubas",
    logo: "/logos/mubas.jpg"
  },
  {
    abbr: "KUHeS",
    name: "Kamuzu University of Health Sciences",
    slug: "kuhes",
    logo: "/logos/kuhes.jpg"
  }
];

export const defaultHomeSchemes: HomeScheme[] = [
  {
    title: "Comprehensive Cover",
    slug: "comprehensive-cover",
    text: "Senior members of staff and their dependents of UNIMA, LUANAR, MUBAS and KUHeS."
  },
  {
    title: "Standard Cover",
    slug: "standard-cover",
    text: "Junior members of staff and their dependents across participating universities."
  },
  {
    title: "Student Cover",
    slug: "student-cover",
    text: "All bonafide UNIMA, LUANAR, MUBAS, and KUHeS undergraduate students."
  },
  {
    title: "Comprehensive Ex Cover",
    slug: "comprehensive-ex-cover",
    text: "A cover option for foreign students at member universities."
  },
  {
    title: "Zikomo Cover",
    slug: "zikomo-cover",
    text: "New members joining UNIMA, LUANAR, MUBAS, and KUHeS."
  }
];

export const defaultHomeAnnouncements: HomeAnnouncement[] = [
  {
    title: "Suspension of MASM Clinics and notice of new Service Providers",
    slug: "suspension-of-masm-clinics-and-notice-of-new-service-providers",
    excerpt: "Find the attached document for your attention and more details.",
    date: "2025-06-13"
  },
  {
    title: "Notice for new service providers",
    slug: "notice-for-new-service-providers",
    excerpt: "Find the attached document for your attention and more details.",
    date: "2024-01-15"
  },
  {
    title: "Adjustments of UNIMED card replacement fees",
    slug: "adjustments-of-unimed-card-replacement-fees",
    excerpt: "Find the attached document for your attention and more details.",
    date: "2024-01-13"
  }
];

export const defaultHomeContent: HomeContentSettings = {
  director: {
    imageUrl: "/professional-businesswoman.png",
    name: "Mrs Leah Kacelenga",
    remark:
      "Welcome to the University of Malawi Medical Scheme (UNIMED). Our commitment is to provide accessible, affordable and quality healthcare services to all our members. We continue to strengthen our service delivery, expand our provider network and innovate for the wellbeing of our members. Thank you for being part of the UNIMED family.",
    role: "Director",
    title: "Director's Remark"
  },
  departments: [
    {
      email: "medical-unimed@unima.ac.mw",
      iconKey: "medical",
      image: "/med.jpg",
      text: "Oversees all medical operations including benefits, claims approvals and more.",
      title: "Medical"
    },
    {
      email: "accounts-unimed@unima.ac.mw",
      iconKey: "accounts",
      image: "/financial-accounting-1.webp",
      text: "Ensures smooth operation of the scheme through receivables and payables.",
      title: "Accounts"
    },
    {
      email: "information-unimed@unima.ac.mw",
      iconKey: "information",
      image: "/ICT.jpg",
      text: "Drives digital operations and information management through ICT systems, registrations and amendments to support efficient and reliable services.",
      title: "Information"
    }
  ],
  faqs: [
    {
      title: "How do I register for UNIMED?",
      content: [
        "To register, fill in the appropriate (Staff or Student) membership registration form which can be obtained from the downloads section or our offices.",
        "For all staff members, you are required to attach two color passport-size photographs with a white background for you, and each dependent in cases of staff members, to the registration forms. Please clearly indicate the name of the person at the back of each photograph.",
        "For Students, the UNIMED team visits Universities during the first semester of the academic year for registrations. All students who miss registration can visit our offices with a student identification card."
      ]
    },
    {
      title: "Where do I access medical services?",
      content: [
        "Visit an authorized Service Provider: Depending on your cover, you can visit any Service Provider of your choice. The list of all authorized service providers can be found on the Service Providers page.",
        "You will be required to produce your UNIMED membership Identification card for verification."
      ]
    },
    {
      title: "How can I access medical services?",
      content: [
        "Access treatment: You will be requested to complete the UNIMED claims forms which are already placed at the hospitals. Please ensure that you have included all information on the claim form: all names and relationships, dates, membership number, cover and University.",
        "Please sign the Claim forms after they have indicated all the items and total cost of treatment. Before signing, please verify that you have received all the medication indicated on the claim form.",
        "The claim forms are in triplicate and you are supposed to collect and keep the blue copy for your records. The hospital will send your bill to UNIMED for settlement. Do not leave the hospital without knowing how much they have charged you for the medication and procedures."
      ]
    },
    {
      title: "How do I get or replace new glasses?",
      content: [
        "Visit any approved optical service provider for eye test and quotations of glasses.",
        "Bring the quotation to UNIMED medical office for approval. The approved quotation can therefore be used to get eyeglasses."
      ]
    },
    {
      title: "How do I replace my lost card?",
      content: [
        "Fill in the Card replacement form which can be downloaded from the Downloads page.",
        "You are required to attach a bank receipt of the amount specified on the form to be processed. Payment details are specified on the form."
      ]
    }
  ]
};

export function normalizeHomeContent(
  value:
    | {
        departments?: unknown;
        directorImageUrl?: string | null;
        directorName?: string | null;
        directorRemark?: string | null;
        directorRole?: string | null;
        directorTitle?: string | null;
        faqs?: unknown;
      }
    | null
    | undefined
): HomeContentSettings {
  return {
    director: {
      imageUrl:
        cleanOptionalString(value?.directorImageUrl) ||
        defaultHomeContent.director.imageUrl,
      name:
        cleanOptionalString(value?.directorName) ||
        defaultHomeContent.director.name,
      remark:
        cleanOptionalString(value?.directorRemark) ||
        defaultHomeContent.director.remark,
      role:
        cleanOptionalString(value?.directorRole) ||
        defaultHomeContent.director.role,
      title:
        cleanOptionalString(value?.directorTitle) ||
        defaultHomeContent.director.title
    },
    departments: normalizeDepartments(value?.departments),
    faqs: normalizeFaqs(value?.faqs)
  };
}

function normalizeDepartments(value: unknown): HomeDepartment[] {
  if (!Array.isArray(value)) {
    return defaultHomeContent.departments;
  }

  const departments = value
    .map((item) => {
      if (!isRecord(item)) {
        return null;
      }

      const title = cleanOptionalString(item.title);
      const text = cleanOptionalString(item.text);
      const image = cleanOptionalString(item.image);

      if (!title || !text || !image) {
        return null;
      }

      return {
        email:
          cleanOptionalString(item.email) ||
          `${title.toLowerCase()}-unimed@unima.ac.mw`,
        iconKey: normalizeDepartmentIcon(item.iconKey),
        image,
        text,
        title
      };
    })
    .filter((item): item is HomeDepartment => Boolean(item));

  return departments.length ? departments : defaultHomeContent.departments;
}

function normalizeFaqs(value: unknown): HomeFaq[] {
  if (!Array.isArray(value)) {
    return defaultHomeContent.faqs;
  }

  const faqs = value
    .map((item) => {
      if (!isRecord(item)) {
        return null;
      }

      const title = cleanOptionalString(item.title);
      const content = Array.isArray(item.content)
        ? item.content.map(cleanOptionalString).filter(Boolean)
        : [];

      if (!title || content.length === 0) {
        return null;
      }

      return {
        content,
        title
      };
    })
    .filter((item): item is HomeFaq => Boolean(item));

  return faqs.length ? faqs : defaultHomeContent.faqs;
}

function normalizeDepartmentIcon(value: unknown): HomeDepartment["iconKey"] {
  if (value === "accounts" || value === "information" || value === "medical") {
    return value;
  }

  return "medical";
}

function cleanOptionalString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
