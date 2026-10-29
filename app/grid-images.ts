import { siteContent } from "./content/site-content";
import type { SiteContent } from "./content/site-content";

export type GridImage = SiteContent["images"][number];

export const gridImages: GridImage[] = siteContent.images;
