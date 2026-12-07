import type { ProjectSummary } from "../project-routes";
import { JsonLd } from "./json-ld";
import { projectImageUrls } from "./project-media";
import { absoluteUrl, personId, siteName, siteUrl, websiteId } from "./site";

export function ProjectJsonLd({ project }: { project: ProjectSummary }) {
  const url = absoluteUrl(`/projects/${project.slug}`);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "CreativeWork",
            "@id": `${url}#work`,
            name: project.title,
            url,
            genre: `${project.category} photography`,
            creator: { "@id": personId },
            author: { "@id": personId },
            isPartOf: { "@id": websiteId },
            image: projectImageUrls(project.title),
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: siteName, item: `${siteUrl}/` },
              { "@type": "ListItem", position: 2, name: "Projects", item: absoluteUrl("/list") },
              { "@type": "ListItem", position: 3, name: project.title, item: url },
            ],
          },
        ],
      }}
    />
  );
}
