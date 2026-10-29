import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { projectFromPath, projectPath, projectPathPattern } from "@/app/project-routes";
import { pageTitle } from "@/app/seo/site";
import { useMountEffect } from "./useMountEffect";

export function useProjectRoute(closedPath: string, closedTitle: string) {
  const pathname = usePathname();
  const openedHereRef = useRef(false);
  const [lastProject, setLastProject] = useState<string | null>(null);
  const openProject = projectFromPath(pathname)?.title ?? null;
  const displayedProject = openProject ?? lastProject;

  const syncTitle = () => {
    const project = projectFromPath(window.location.pathname);
    document.title = project ? pageTitle(project.title) : closedTitle;
  };

  useMountEffect(() => {
    window.addEventListener("popstate", syncTitle);
    return () => {
      window.removeEventListener("popstate", syncTitle);
    };
  });

  const openProjectPage = (title: string) => {
    openedHereRef.current = true;
    setLastProject(title);
    window.history.pushState(null, "", projectPath(title));
    syncTitle();
  };

  const closeProjectPage = () => {
    if (!projectPathPattern.test(window.location.pathname)) return;
    setLastProject(projectFromPath(window.location.pathname)?.title ?? null);
    if (openedHereRef.current) {
      openedHereRef.current = false;
      window.history.back();
      return;
    }
    window.history.pushState(null, "", closedPath);
    syncTitle();
  };

  return { openProject, displayedProject, openProjectPage, closeProjectPage };
}
