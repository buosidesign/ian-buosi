import type { Metadata } from "next";
import { pageMetadata } from "../seo/page-metadata";
import { siteName } from "../seo/site";
import { About } from "./about";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "About Ian Buosi, a Brazilian-born, New York–raised photographer and director bringing cinematic, editorial work to fashion, music, and luxury brands.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <h1 className="u-sr-only">About {siteName}</h1>
      <About />
    </>
  );
}
