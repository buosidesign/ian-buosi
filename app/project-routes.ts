import { siteContent } from "./content/site-content";

export type ProjectSummary = (typeof siteContent.projects)[number];

export const projectPathPattern = /^\/projects\/([^/]+)\/?$/;

export const projectBySlug = new Map<string, ProjectSummary>(
  siteContent.projects.map((project) => [project.slug, project]),
);

const slugByTitle = new Map(siteContent.projects.map(({ title, slug }) => [title, slug]));

export function projectPath(title: string) {
  return `/projects/${slugByTitle.get(title)}`;
}

export function projectFromPath(pathname: string) {
  const slug = pathname.match(projectPathPattern)?.[1];
  return slug ? projectBySlug.get(decodeURIComponent(slug)) ?? null : null;
}
