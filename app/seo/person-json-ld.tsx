import { contactEmail, instagramUrl, siteDescription, siteName, siteUrl } from "./site";

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteName,
  url: siteUrl,
  description: siteDescription,
  jobTitle: ["Photographer", "Director"],
  email: `mailto:${contactEmail}`,
  birthPlace: { "@type": "Country", name: "Brazil" },
  homeLocation: { "@type": "City", name: "New York" },
  knowsAbout: ["Photography", "Film direction", "Fashion photography", "Music videos", "Commercial campaigns"],
  sameAs: [instagramUrl],
};

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteName,
  url: siteUrl,
  author: { "@type": "Person", name: siteName, url: siteUrl },
};

export function PersonJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify([person, website]).replace(/</g, "\\u003c") }}
    />
  );
}
