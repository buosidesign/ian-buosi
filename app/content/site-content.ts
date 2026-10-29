import siteContentJson from "./site-content.json";
import type { Category } from "../project-categories";

export type SiteContent = {
  settings: {
    bio: string[];
    email: string;
    instagram: string;
    description: string;
  };
  projects: { title: string; slug: string; category: Category }[];
  images: {
    src: string;
    width: number;
    height: number;
    assetId: string;
    alt: string;
    project: string;
  }[];
  videos: {
    src: string;
    poster: string | null;
    width: number | null;
    height: number | null;
    project: string;
  }[];
};

export const siteContent = siteContentJson as SiteContent;
