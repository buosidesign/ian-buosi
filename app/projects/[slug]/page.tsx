import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { List } from "../../list/list";
import { projectBySlug } from "../../project-routes";
import { pageMetadata } from "../../seo/page-metadata";
import { ProjectJsonLd } from "../../seo/project-json-ld";
import { siteName } from "../../seo/site";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [...projectBySlug.keys()].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = projectBySlug.get((await params).slug);
  if (!project) return {};
  return pageMetadata({
    title: project.title,
    description: `${project.title}, a ${project.category.toLowerCase()} project by ${siteName}, New York photographer and director.`,
    path: `/projects/${project.slug}`,
  });
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = projectBySlug.get((await params).slug);
  if (!project) notFound();
  return (
    <>
      <ProjectJsonLd project={project} />
      <h1 className="u-sr-only">{project.title}</h1>
      <List />
    </>
  );
}
