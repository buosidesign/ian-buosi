import type { Metadata } from "next";
import { Grid } from "./grid";
import { pageMetadata } from "./seo/page-metadata";
import { siteDescription, siteName } from "./seo/site";

export const metadata: Metadata = {
  ...pageMetadata({
    title: `${siteName} — Photographer & Director`,
    description: siteDescription,
    path: "/",
  }),
  title: { absolute: `${siteName} — Photographer & Director` },
};

export default function Home() {
  return (
    <>
      <h1 className="u-sr-only">{siteName} — Photographer and Director</h1>
      <Grid />
    </>
  );
}
