"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { preload } from "react-dom";
import { useMountEffect } from "@/hooks/useMountEffect";
import { usePageReveal } from "@/hooks/usePageReveal";
import { useProjectRoute } from "@/hooks/useProjectRoute";
import { projectPath } from "../project-routes";
import { pageTitle } from "../seo/site";
import { SiteLogo, SiteNav } from "../nav";
import { ProjectModal } from "../project-modal";
import { gridImages } from "../grid-images";
import type { GridImage } from "../grid-images";
import { projectVideos } from "../project-videos";
import { projectCategory } from "../project-categories";
import type { Category } from "../project-categories";
import { CategoryFilter, FILTER_LEAVE_DURATION } from "../category-filter";

const PREVIEW_COUNT = 1;

export function List() {
  usePageReveal();
  const [hoveredProject, setHoveredProject] = useState<string | null>(null);
  const { openProject, displayedProject, openProjectPage, closeProjectPage } = useProjectRoute("/list", pageTitle("Projects"));
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null
  );
  const [filter, setFilter] = useState<{
    category: Category | null;
    version: number;
  }>({ category: null, version: 0 });
  const filterTimerRef = useRef(0);
  const modalRef = useRef<HTMLDivElement>(null);

  useMountEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeProjectPage();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  });

  const projects = useMemo(() => {
    const byProject = new Map<string, GridImage[]>();
    for (const image of gridImages) {
      const images = byProject.get(image.project) ?? [];
      images.push(image);
      byProject.set(image.project, images);
    }
    for (const video of projectVideos) {
      if (byProject.has(video.project)) continue;
      byProject.set(
        video.project,
        video.poster && video.width && video.height
          ? [
              {
                src: video.poster,
                width: video.width,
                height: video.height,
                assetId: video.poster,
                alt: video.project,
                project: video.project,
              },
            ]
          : [],
      );
    }
    const videoCount = (name: string) =>
      projectVideos.filter((video) => video.project === name).length;
    return [...byProject.entries()].map(([name, images]) => ({
      name,
      images,
      count: gridImages.filter((image) => image.project === name).length +
        videoCount(name),
    }));
  }, []);

  for (const { images } of projects) {
    if (images[0]) preload(images[0].src, { as: "image", fetchPriority: "low" });
  }

  const matches = (name: string, category: Category | null) =>
    category === null || projectCategory[name] === category;

  const visibleProjects = projects.filter(({ name }) =>
    matches(name, filter.category)
  );

  const isLeaving = (name: string) =>
    selectedCategory !== filter.category && !matches(name, selectedCategory);

  const selectCategory = (category: Category | null) => {
    if (category === selectedCategory) return;
    setSelectedCategory(category);
    setHoveredProject(null);
    window.clearTimeout(filterTimerRef.current);
    filterTimerRef.current = window.setTimeout(() => {
      setFilter((current) => ({ category, version: current.version + 1 }));
    }, FILTER_LEAVE_DURATION);
  };

  const previews = useMemo(() => {
    if (!hoveredProject) return [];
    const project = projects.find(({ name }) => name === hoveredProject);
    if (!project) return [];
    return project.images.slice(0, PREVIEW_COUNT).map((image) => ({
      image,
      x: `${(20 + Math.random() * 60).toFixed(1)}%`,
      y: `${(24 + Math.random() * 52).toFixed(1)}%`,
    }));
  }, [projects, hoveredProject]);

  return (
    <div className="c-stage c-list">
      <SiteLogo />
      <div className="c-list__previews">
        {previews.map(({ image, x, y }) => (
          <div
            key={`${hoveredProject}:${image.src}`}
            className="c-list__preview"
            style={{ "--preview-x": x, "--preview-y": y } as React.CSSProperties}
          >
            <Image
              src={image.src}
              width={image.width}
              height={image.height}
              alt={image.alt}
              sizes="26vw"
              loading="eager"
              draggable={false}
            />
          </div>
        ))}
      </div>
      <main className="c-list__inner">
        <ul
          key={filter.version}
          className={`c-list__items${filter.version > 0 ? " is--filtered" : ""}`}
        >
          {visibleProjects.map((project, index) => (
            <li key={project.name} style={{ "--index": index } as React.CSSProperties}>
              <a
                href={projectPath(project.name)}
                className={`c-list__item${
                  isLeaving(project.name) ? " is--leaving" : ""
                }`}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch") setHoveredProject(project.name);
                }}
                onPointerLeave={() => setHoveredProject(null)}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                  event.preventDefault();
                  modalRef.current?.scrollTo(0, 0);
                  openProjectPage(project.name);
                }}
              >
                {project.name}
                <sup className="c-list__count">{project.count}</sup>
              </a>
            </li>
          ))}
        </ul>
      </main>
      <CategoryFilter selected={selectedCategory} onSelect={selectCategory} />
      <ProjectModal
        ref={modalRef}
        project={displayedProject}
        isOpen={openProject !== null}
        onClose={closeProjectPage}
      />
      <SiteNav />
    </div>
  );
}
