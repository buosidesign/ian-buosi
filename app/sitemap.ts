import type { MetadataRoute } from "next";
import { siteContent } from "./content/site-content";
import { projectBySlug } from "./project-routes";
import { projectImageUrls } from "./seo/project-media";
import { absoluteUrl, siteUrl } from "./seo/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    {
      url: `${siteUrl}/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
      images: siteContent.images.map((image) => absoluteUrl(image.src)),
    },
    { url: `${siteUrl}/list`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/about`, lastModified, changeFrequency: "yearly", priority: 0.6 },
    ...[...projectBySlug.values()].map(({ slug, title }) => ({
      url: `${siteUrl}/projects/${slug}`,
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.7,
      images: projectImageUrls(title),
    })),
  ];
}
