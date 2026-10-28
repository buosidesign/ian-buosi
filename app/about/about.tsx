"use client";

import { usePageReveal } from "@/hooks/usePageReveal";
import { SiteLogo, SiteNav } from "../nav";

export function About() {
  usePageReveal();
  return (
    <div className="c-stage c-about">
      <SiteLogo />
      <main className="c-about__inner">
        <div className="c-about__top">
          <div className="c-about__bio align--center">
            <p>
              Ian Buosi is a Brazilian-born, New York–raised photographer and
              director whose work blends artistry with global influence.
              Beginning with photography and expanding into film, he has built
              a diverse body of work across fashion, music, and commercial
              campaigns. His clients range from internationally acclaimed
              artists to world-leading companies, where he brings a cinematic
              sensibility and editorial precision.
            </p>
            <p>
              Known for balancing cultural authenticity with luxury
              storytelling, Ian crafts imagery that resonates across both
              commercial and creative worlds.
            </p>
          </div>
        </div>
        <div className="c-about__links flex justify--space-between gap-8 rgap-2 sm-gap-4">
          <div className="align--left">
            <span className="anchor-item">
              <a href="mailto:ian@iyn.agency" title="Contact">
                Contact
              </a>
            </span>
          </div>
          <div className="align--right">
            <span className="anchor-item">
              <a
                href="https://www.instagram.com/ianbuosi"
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
