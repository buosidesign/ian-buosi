import { JsonLd } from "./json-ld";
import { contactEmail, instagramUrl, personId, siteDescription, siteName, siteUrl, websiteId } from "./site";

const person = {
  "@type": "Person",
  "@id": personId,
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
  "@type": "WebSite",
  "@id": websiteId,
  name: siteName,
  url: siteUrl,
  inLanguage: "en-US",
  author: { "@id": personId },
  publisher: { "@id": personId },
};

export function PersonJsonLd() {
  return <JsonLd data={{ "@context": "https://schema.org", "@graph": [person, website] }} />;
}
