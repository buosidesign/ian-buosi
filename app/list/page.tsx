import type { Metadata } from "next";
import { pageMetadata } from "../seo/page-metadata";
import { siteName } from "../seo/site";
import { List } from "./list";

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description:
    "Selected photography and film by Ian Buosi for Travis Scott, Stevie Wonder, Gunna, Don Toliver, Dior, Lacoste, Jordan, Adidas, and more.",
  path: "/list",
});

export default function ListPage() {
  return (
    <>
      <h1 className="u-sr-only">Projects by {siteName}</h1>
      <List />
    </>
  );
}
