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

];
export const announcementItems: AnnouncementItem[] = [
 
];
