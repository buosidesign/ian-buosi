import { siteContent } from "./content/site-content";
import type { SiteContent } from "./content/site-content";

export type ProjectVideo = SiteContent["videos"][number];

export const projectVideos: ProjectVideo[] = siteContent.videos;
