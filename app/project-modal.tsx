"use client";

import Image from "next/image";
import { useMemo } from "react";
import { gridImages } from "./grid-images";
import type { GridImage } from "./grid-images";
import { projectVideos } from "./project-videos";

export function ProjectModal({
  project,
  isOpen,
  onClose,
  ref,
}: {
  project: string | null;
  isOpen: boolean;
  onClose: () => void;
  ref?: React.Ref<HTMLDivElement>;
}) {
  const columns = useMemo(() => {
    const stacks: GridImage[][] = [[], []];
    const stackHeights = [0, 0];
    for (const image of gridImages) {
      if (image.project !== project) continue;
      const shorter = stackHeights[0] <= stackHeights[1] ? 0 : 1;
      stacks[shorter].push(image);
      stackHeights[shorter] += image.height / image.width;
    }
    return stacks;
  }, [project]);
  const videos = projectVideos.filter((video) => video.project === project);
  if (!project) return null;
  return (
    <div
      ref={ref}
      className={`c-projectmodal${isOpen ? " is--open" : ""}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <header className="c-projectmodal__header">
        <span className="c-projectmodal__title">{project}</span>
        <button
          type="button"
          className="c-projectmodal__close"
          aria-label="Close"
          onClick={onClose}
        >
          +
        </button>
      </header>
      {isOpen && videos.length > 0 && (
        <div className="c-projectmodal__videos">
          {videos.map((video) => (
            <div
              key={video.src}
              className={`c-projectmodal__video${
                (video.height ?? 0) > (video.width ?? 0) ? " is--portrait" : ""
              }`}
            >
              <video
                src={video.src}
                poster={video.poster ?? undefined}
                width={video.width ?? undefined}
                height={video.height ?? undefined}
                controls
                playsInline
                preload="none"
              />
            </div>
          ))}
        </div>
      )}
      <div className="c-projectmodal__grid">
        {columns.map((column, columnIndex) => (
          <div key={columnIndex} className="c-projectmodal__column">
            {column.map((image) => (
              <div key={image.src} className="c-projectmodal__item">
                <Image
                  src={image.src}
                  width={image.width}
                  height={image.height}
                  alt={image.alt}
                  sizes="(max-width: 768px) 92vw, 44vw"
                  draggable={false}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
