import type { Metadata } from "next";
import { ogImage } from "./og-image";
import { pageTitle, siteName } from "./site";

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
};

export function pageMetadata({ title, description, path }: PageMetadataInput): Metadata {
  const fullTitle = title.includes(siteName) ? title : pageTitle(title);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: fullTitle, description, url: path, siteName, type: "website", locale: "en_US", images: [ogImage] },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [ogImage] },
  };
}
