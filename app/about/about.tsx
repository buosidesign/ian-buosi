"use client";

import { usePageReveal } from "@/hooks/usePageReveal";
import { contactEmail, instagramUrl } from "../seo/site";
import { siteContent } from "../content/site-content";
import { SiteLogo, SiteNav } from "../nav";

export function About() {
  usePageReveal();
  return (
    <div className="c-stage c-about">
      <SiteLogo />
      <main className="c-about__inner">
        <div className="c-about__top">
          <div className="c-about__bio align--center">
            {siteContent.settings.bio.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
        <div className="c-about__links flex justify--space-between gap-8 rgap-2 sm-gap-4">
          <div className="align--left">
            <span className="anchor-item">
              <a href={`mailto:${contactEmail}`} title="Contact">
                Contact
              </a>
            </span>
          </div>
          <div className="align--right">
            <span className="anchor-item">
              <a
                href={instagramUrl}
                title="Instagram"
                target="_blank"
                rel="noopener"
              >
                IG
              </a>
            </span>
          </div>
        </div>
      </main>
      <SiteNav />
    </div>
  );
}
