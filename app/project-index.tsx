"use client";

import type { MouseEvent as ReactMouseEvent } from "react";
import { siteContent } from "./content/site-content";
import type { Category } from "./project-categories";
import { projectPath } from "./project-routes";

function isModifiedClick(event: ReactMouseEvent) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

export function ProjectIndex({
  category,
  isOpen,
  onHover,
  onOpen,
  onPointerEnter,
  onPointerLeave,
}: {
  category: Category | null;
  isOpen: boolean;
  onHover: (project: string | null) => void;
  onOpen: (project: string) => void;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
}) {
  const projects = siteContent.projects.filter(
    (project) => category === null || project.category === category
  );
  return (
    <nav
      className={`c-index${isOpen ? " is--open" : ""}`}
      aria-label="Projects"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocus={onPointerEnter}
      onBlur={onPointerLeave}
    >
      <ol key={category ?? "All"} className="c-index__items">
        {projects.map(({ title, slug }, index) => (
          <li key={slug} className="c-index__row" style={{ "--index": index } as React.CSSProperties}>
            <span className="c-index__number" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <a
              href={projectPath(title)}
              className="c-index__item"
              onPointerEnter={() => onHover(title)}
              onPointerLeave={() => onHover(null)}
              onFocus={() => onHover(title)}
              onBlur={() => onHover(null)}
              onClick={(event) => {
                if (isModifiedClick(event)) return;
                event.preventDefault();
                onOpen(title);
              }}
            >
              {title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
