"use client";

import Link from "next/link";
import { usePageReveal } from "@/hooks/usePageReveal";
import { SiteLogo, SiteNav } from "./nav";

export default function NotFound() {
  usePageReveal();
  return (
    <div className="c-stage c-notfound">
      <SiteLogo />
      <main className="c-notfound__inner align--center">
        <span className="c-notfound__title">404</span>
        <span className="c-notfound__text">This page drifted off the grid</span>
        <span className="anchor-item c-notfound__link">
          <Link href="/">Back to Grid</Link>
        </span>
      </main>
      <SiteNav />
    </div>
  );
}
