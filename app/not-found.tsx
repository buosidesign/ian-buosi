import type { Metadata } from "next";
import { NotFoundView } from "./not-found-view";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <h1 className="u-sr-only">Page not found</h1>
      <NotFoundView />
    </>
  );
}
