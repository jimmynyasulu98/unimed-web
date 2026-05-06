export type MediaCategory =
  | "Member Services"
  | "Student Cover"
  | "Retirees"
  | "Events"
  | "Office"
  | "Scheme Activities"
  | "University Outreach";

export type AnnouncementCategory =
  | "Notices"
  | "Service Providers"
  | "Member Updates"
  | "Downloads";

export type GalleryItem = {
  title: string;
  category: MediaCategory;
  date: string;
  image: string;
  alt: string;
};

export type AnnouncementItem = {
  title: string;
  slug?: string;
  category: AnnouncementCategory;
  date: string;
  excerpt: string;
  featured?: boolean;
  image?: string;
  documentUrl?: string;
};

export const galleryItems: GalleryItem[] = [
  {
    title: "UNIMED member accessing medical services",
    category: "Member Services",
    date: "2024-05-15",
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80",
    alt: "Healthcare worker consulting a member at a desk"
  },
  {
    title: "LUANAR NRC campus students waiting for medical services",
    category: "Student Cover",
    date: "2024-05-10",
    image:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80",
    alt: "Students gathered outside near a clinic sign"
  },
  {
    title: "A proud retiree under UNIMED cover",
    category: "Retirees",
    date: "2024-04-28",
    image:
      "https://images.unsplash.com/photo-1581579186913-45ac3e6efe93?auto=format&fit=crop&w=900&q=80",
    alt: "Retired member standing confidently near an office"
  },
  {
    title: "Member consultation at UNIMED office",
    category: "Member Services",
    date: "2024-04-22",
    image:
      "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=900&q=80",
    alt: "Nurse consulting a patient at a clinic desk"
  },
  {
    title: "Welcoming members at UNIMED reception",
    category: "Office",
    date: "2024-04-12",
    image:
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=900&q=80",
    alt: "Reception desk helping a healthcare member"
  },
  {
    title: "Health outreach during Wellness Week",
    category: "Events",
    date: "2024-04-05",
    image:
      "https://images.unsplash.com/photo-1576765607924-40ae6b0e0336?auto=format&fit=crop&w=900&q=80",
    alt: "Healthcare outreach event under a tent"
  },
  {
    title: "Partner hospital support in action",
    category: "Scheme Activities",
    date: "2024-03-29",
    image:
      "https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=900&q=80",
    alt: "Doctor speaking with a patient in a hospital corridor"
  },
  {
    title: "UNIMED awareness session with university staff",
    category: "University Outreach",
    date: "2024-03-20",
    image:
      "https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=900&q=80",
    alt: "University staff gathered for an awareness session"
  }
];

export const announcementItems: AnnouncementItem[] = [
  {
    title: "Suspension of MASM Clinics and notice of new Service Providers",
    category: "Notices",
    date: "2025-06-13",
    excerpt:
      "Find the attached document for your attention. UNIMED remains committed to ensuring quality healthcare services for all members.",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=900&q=80"
  },
  {
    title: "Notice for new service providers",
    category: "Service Providers",
    date: "2024-01-15",
    excerpt:
      "We are pleased to announce the addition of new service providers. Find the attached document for more details."
  },
  {
    title: "Adjustments of UNIMED card replacement fees",
    category: "Notices",
    date: "2024-01-13",
    excerpt:
      "The UNIMED Board has approved card replacement fee adjustments effective 1st April 2024."
  },
  {
    title: "Reminder: Update your member information",
    category: "Member Updates",
    date: "2024-05-20",
    excerpt:
      "Keep your contact details up to date to ensure you receive important communications and benefits information."
  },
  {
    title: "Annual benefit review update",
    category: "Notices",
    date: "2024-04-12",
    excerpt:
      "UNIMED is conducting its annual benefit review to ensure continued quality and value for our members."
  },
  {
    title: "Holiday service hours notice",
    category: "Notices",
    date: "2024-03-18",
    excerpt:
      "Please take note of UNIMED office hours during the upcoming public holidays over the Easter period."
  },
  {
    title: "Update on provider accreditation",
    category: "Service Providers",
    date: "2024-02-28",
    excerpt:
      "List of accredited healthcare providers has been updated. Download the latest provider list for your reference."
  }
];
