"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, MouseEvent as ReactMouseEvent } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";
import { usePageReveal } from "@/hooks/usePageReveal";
import { useProjectRoute } from "@/hooks/useProjectRoute";
import { SiteLogo, SiteNav } from "./nav";
import { ProjectModal } from "./project-modal";
import { gridImages } from "./grid-images";
import type { GridImage } from "./grid-images";
import { categories, projectCategory } from "./project-categories";
import type { Category } from "./project-categories";
import { CategoryFilter, FILTER_LEAVE_DURATION } from "./category-filter";
import { layoutGrid } from "./grid-layout";
import { ProjectIndex } from "./project-index";
import { homeTitle } from "./seo/site";

const STRIDE_X_RATIO = 0.232;
const STRIDE_Y_RATIO = 0.48667;
const BUFFER = 7;
const MIN_SCALE = 0.45;
const MAX_SCALE = 2;
const ZOOM_SENSITIVITY = 0.001;
const FRICTION = 0.95;
const DRIFT_SPEED = 0.4;
const CLICK_TOLERANCE = 6;
const HOVER_INTENT_DELAY = 220;
const HOVER_SPEED_LIMIT = 2;
const FILTER_ENTER_STAGGER = 0.08;
const INDEX_CLOSE_DELAY = 400;

function mod(value: number, modulus: number) {
  return ((value % modulus) + modulus) % modulus;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

const imagesByCategory = new Map<Category, GridImage[]>(
  categories.map((category) => [
    category,
    gridImages.filter((image) => projectCategory[image.project] === category),
  ])
);

function imagePool(category: Category | null) {
  return category === null ? gridImages : imagesByCategory.get(category) ?? gridImages;
}

function layoutFor(
  dims: { cols: number; rows: number; seed: number },
  category: Category | null
) {
  return layoutGrid(imagePool(category), dims.cols, dims.rows, dims.seed);
}

type CellCoords = { ix: number; iy: number };

type SafariGestureEvent = Event & { scale: number; clientX: number; clientY: number };

export function Grid() {
  usePageReveal();
  const [dims, setDims] = useState({ cols: 0, rows: 0, seed: 0 });
  const [focusedProject, setFocusedProject] = useState<string | null>(null);
  const [centerLabel, setCenterLabel] = useState("Ian Buosi");
  const [hasExplored, setHasExplored] = useState(false);
  const { openProject, displayedProject, openProjectPage, closeProjectPage } = useProjectRoute("/", homeTitle);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null
  );
  const [index, setIndex] = useState<{
    category: Category | null;
    isOpen: boolean;
  }>({ category: null, isOpen: false });
  const indexCloseTimerRef = useRef(0);
  const [filter, setFilter] = useState<{
    category: Category | null;
    version: number;
  }>({ category: null, version: 0 });
  const filterTimerRef = useRef(0);
  const modalRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef(0);
  const fieldRef = useRef<HTMLDivElement>(null);
  const cellsRef = useRef(new Map<HTMLDivElement, CellCoords>());
  const viewRef = useRef({
    offsetX: 0,
    offsetY: 0,
    vx: 0,
    vy: 0,
    scale: 1,
    strideX: 0,
    strideY: 0,
    cols: 0,
    rows: 0,
    dragging: false,
    pointerActive: false,
    captured: false,
    moved: false,
    pointerId: 0,
    downX: 0,
    downY: 0,
    lastX: 0,
    lastY: 0,
    pointers: new Map<number, { x: number; y: number }>(),
    pinchDist: 0,
    pinchMidX: 0,
    pinchMidY: 0,
  });

  useMountEffect(() => {
    const field = fieldRef.current;
    const view = viewRef.current;
    if (!field) return;

    const viewportSize = () => ({
      width: field.clientWidth || window.innerWidth,
      height: field.clientHeight || window.innerHeight,
    });

    const updateStrides = () => {
      const { width, height } = viewportSize();
      view.strideX = width * STRIDE_X_RATIO;
      view.strideY = height * STRIDE_Y_RATIO;
    };

    const ensureCoverage = () => {
      const { width, height } = viewportSize();
      let needCols = Math.ceil(width / (view.strideX * MIN_SCALE)) + BUFFER;
      if (needCols % 2 === 1) needCols += 1;
      const needRows = Math.ceil(height / (view.strideY * MIN_SCALE)) + BUFFER;
      if (needCols > view.cols || needRows > view.rows) {
        view.cols = Math.max(view.cols, needCols);
        view.rows = Math.max(view.rows, needRows);
        setDims((current) => ({
          cols: view.cols,
          rows: view.rows,
          seed: current.seed,
        }));
      }
    };

    updateStrides();
    ensureCoverage();
    setDims((current) => ({
      ...current,
      seed: (Math.random() * 1e9) | 0 || 1,
    }));

    const zoomAroundPoint = (requestedScale: number, clientX: number, clientY: number) => {
      const oldScale = view.scale;
      const nextScale = clamp(requestedScale, MIN_SCALE, MAX_SCALE);
      if (nextScale === oldScale) return;
      const rect = field.getBoundingClientRect();
      const cursorX = clientX - rect.left;
      const cursorY = clientY - rect.top;
      view.offsetX = (view.offsetX - cursorX) * (nextScale / oldScale) + cursorX;
      view.offsetY = (view.offsetY - cursorY) * (nextScale / oldScale) + cursorY;
      view.scale = nextScale;
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setHasExplored(true);
      zoomAroundPoint(view.scale - event.deltaY * ZOOM_SENSITIVITY, event.clientX, event.clientY);
    };

    let gestureStartScale = 1;
    const onGestureStart = (event: Event) => {
      event.preventDefault();
      gestureStartScale = view.scale;
    };

    const onGestureChange = (event: Event) => {
      event.preventDefault();
      if (view.pointers.size >= 2) return;
      const gesture = event as SafariGestureEvent;
      setHasExplored(true);
      zoomAroundPoint(gestureStartScale * gesture.scale, gesture.clientX, gesture.clientY);
    };

    const onResize = () => {
      updateStrides();
      ensureCoverage();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeProjectPage();
    };

    field.addEventListener("wheel", onWheel, { passive: false });
    field.addEventListener("gesturestart", onGestureStart);
    field.addEventListener("gesturechange", onGestureChange);
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKeyDown);

    const render = () => {
      const sizeX = view.strideX * view.scale;
      const sizeY = view.strideY * view.scale;
      const gridWidth = view.cols * sizeX;
      const gridHeight = view.rows * sizeY;
      if (!gridWidth || !gridHeight) return;
      const shiftX = -Math.floor(BUFFER / 2) * sizeX;
      const shiftY = -Math.floor(BUFFER / 2) * sizeY;
      const wrappedOffsetX = mod(view.offsetX, gridWidth);
      const wrappedOffsetY = mod(view.offsetY, gridHeight);
      field.style.setProperty("--cell-w", `${sizeX}px`);
      field.style.setProperty("--cell-h", `${sizeY}px`);
      cellsRef.current.forEach((coords, cell) => {
        const stagger = coords.ix % 2 === 1 ? sizeY / 2 : 0;
        const x = mod(coords.ix * sizeX + wrappedOffsetX, gridWidth) + shiftX;
        const y =
          mod(coords.iy * sizeY + wrappedOffsetY, gridHeight) +
          shiftY +
          stagger;
        cell.style.transform = `translate3d(${x}px,${y}px,0)`;
      });
    };

    let frameId = 0;
    const tick = () => {
      if (!view.dragging) {
        view.offsetX += view.vx;
        view.offsetY += view.vy;
        const speed = Math.hypot(view.vx, view.vy);
        if (speed > 0) {
          const easedSpeed = DRIFT_SPEED + (speed - DRIFT_SPEED) * FRICTION;
          view.vx *= easedSpeed / speed;
          view.vy *= easedSpeed / speed;
        }
      }
      render();
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
      field.removeEventListener("wheel", onWheel);
      field.removeEventListener("gesturestart", onGestureStart);
      field.removeEventListener("gesturechange", onGestureChange);
    };
  });

  const setProjectFocus = (project: string | null) => {
    const field = fieldRef.current;
    if (!field) return;
    window.clearTimeout(hoverTimerRef.current);
    field.classList.toggle("has--focus", project !== null);
    document.body.classList.toggle("js-focus--active", project !== null);
    cellsRef.current.forEach((_, cell) => {
      cell.classList.toggle(
        "is--focus",
        project !== null && cell.dataset.project === project
      );
    });
    setFocusedProject(project);
    if (project !== null) setCenterLabel(project);
  };

  const scheduleProjectFocus = (project: string | null) => {
    window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(
      () => setProjectFocus(project),
      HOVER_INTENT_DELAY
    );
  };

  const onPointerOver = (event: ReactPointerEvent<HTMLDivElement>) => {
    const view = viewRef.current;
    if (view.dragging || event.pointerType === "touch") return;
    const target = event.target as HTMLElement;
    const cell =
      target.tagName === "IMG" ? target.closest<HTMLElement>(".canvas-item") : null;
    const project = cell?.dataset.project ?? null;
    if (project !== null && Math.hypot(view.vx, view.vy) > HOVER_SPEED_LIMIT) {
      scheduleProjectFocus(null);
      return;
    }
    scheduleProjectFocus(project);
  };

  const zoomAt = (nextScale: number, centerX: number, centerY: number) => {
    const view = viewRef.current;
    view.offsetX =
      (view.offsetX - centerX) * (nextScale / view.scale) + centerX;
    view.offsetY =
      (view.offsetY - centerY) * (nextScale / view.scale) + centerY;
    view.scale = nextScale;
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const view = viewRef.current;
    view.pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (view.pointers.size === 2) {
      const rect = event.currentTarget.getBoundingClientRect();
      const [first, second] = [...view.pointers.values()];
      view.pinchDist = Math.hypot(first.x - second.x, first.y - second.y);
      view.pinchMidX = (first.x + second.x) / 2 - rect.left;
      view.pinchMidY = (first.y + second.y) / 2 - rect.top;
      view.dragging = false;
      view.moved = true;
      view.vx = view.vy = 0;
      setProjectFocus(null);
      setHasExplored(true);
      return;
    }
    view.pointerActive = true;
    view.moved = false;
    view.captured = false;
    view.pointerId = event.pointerId;
    view.downX = view.lastX = event.clientX;
    view.downY = view.lastY = event.clientY;
    view.vx = view.vy = 0;
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const view = viewRef.current;
    const field = fieldRef.current;
    if (!field) return;

    if (view.pointers.size === 2) {
      const pointer = view.pointers.get(event.pointerId);
      if (!pointer) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      const [first, second] = [...view.pointers.values()];
      const dist = Math.hypot(first.x - second.x, first.y - second.y);
      const rect = field.getBoundingClientRect();
      const midX = (first.x + second.x) / 2 - rect.left;
      const midY = (first.y + second.y) / 2 - rect.top;
      if (view.pinchDist > 0 && dist > 0) {
        const nextScale = clamp(
          view.scale * (dist / view.pinchDist),
          MIN_SCALE,
          MAX_SCALE
        );
        zoomAt(nextScale, midX, midY);
        view.offsetX += midX - view.pinchMidX;
        view.offsetY += midY - view.pinchMidY;
      }
      view.pinchDist = dist;
      view.pinchMidX = midX;
      view.pinchMidY = midY;
      return;
    }

    if (!view.pointerActive) return;

    const distanceX = Math.abs(event.clientX - view.downX);
    const distanceY = Math.abs(event.clientY - view.downY);

    if (
      !view.moved &&
      (distanceX > CLICK_TOLERANCE || distanceY > CLICK_TOLERANCE)
    ) {
      view.moved = true;
      view.dragging = true;
      setProjectFocus(null);
      setHasExplored(true);
      field.classList.add("is--dragging");
      field.setPointerCapture?.(view.pointerId);
      view.captured = true;
    }

    if (!view.dragging) return;

    const deltaX = event.clientX - view.lastX;
    const deltaY = event.clientY - view.lastY;
    view.offsetX += deltaX;
    view.offsetY += deltaY;
    view.vx = deltaX;
    view.vy = deltaY;
    view.lastX = event.clientX;
    view.lastY = event.clientY;
  };

  const onPointerEnd = (event?: ReactPointerEvent<HTMLDivElement>) => {
    const view = viewRef.current;
    const field = fieldRef.current;
    if (event) {
      view.pointers.delete(event.pointerId);
    } else {
      view.pointers.clear();
    }
    if (view.pointers.size < 2) {
      view.pinchDist = 0;
    }
    view.pointerActive = false;
    if (view.captured) field?.releasePointerCapture?.(view.pointerId);
    view.dragging = false;
    field?.classList.remove("is--dragging");
  };

  const onClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    const view = viewRef.current;
    if (view.moved) {
      event.preventDefault();
      event.stopPropagation();
    }
    view.moved = false;
  };

  const onFieldClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.tagName !== "IMG") return;
    const project = target.closest<HTMLElement>(".canvas-item")?.dataset
      .project;
    if (!project) return;
    showProject(project);
  };

  const showProject = (project: string) => {
    setProjectFocus(null);
    modalRef.current?.scrollTo(0, 0);
    openProjectPage(project);
  };

  const keepIndexOpen = () => {
    window.clearTimeout(indexCloseTimerRef.current);
  };

  const closeIndexSoon = () => {
    keepIndexOpen();
    indexCloseTimerRef.current = window.setTimeout(() => {
      setIndex((current) => ({ ...current, isOpen: false }));
    }, INDEX_CLOSE_DELAY);
  };

  const previewCategory = (category: Category | null | undefined) => {
    if (category === undefined) {
      closeIndexSoon();
      return;
    }
    keepIndexOpen();
    setIndex({ category, isOpen: true });
  };

  const selectCategory = (category: Category | null) => {
    keepIndexOpen();
    setIndex((current) => ({ ...current, isOpen: false }));
    const field = fieldRef.current;
    if (!field || category === selectedCategory) return;
    setSelectedCategory(category);
    setProjectFocus(null);
    field.classList.add("is--filtered");
    const nextLayout = layoutFor(dims, category);
    cellsRef.current.forEach(({ ix, iy }, cell) => {
      const nextImage = nextLayout[iy]?.[ix];
      cell.classList.toggle("is--leaving", cell.dataset.src !== nextImage?.src);
    });
    window.clearTimeout(filterTimerRef.current);
    filterTimerRef.current = window.setTimeout(() => {
      setFilter((current) => ({ category, version: current.version + 1 }));
    }, FILTER_LEAVE_DURATION);
  };

  const tiles = useMemo(() => {
    if (dims.seed === 0) return null;
    const layout = layoutFor(dims, filter.category);
    const view = viewRef.current;
    const shift = Math.floor(BUFFER / 2);
    const viewportWidth = view.strideX / STRIDE_X_RATIO;
    const viewportHeight = view.strideY / STRIDE_Y_RATIO;
    return Array.from({ length: dims.rows }, (_, iy) =>
      Array.from({ length: dims.cols }, (_, ix) => {
        const image = layout[iy][ix];
        const centerX = (ix - shift + 0.5) * view.strideX;
        const centerY =
          (iy - shift + 0.5) * view.strideY +
          (ix % 2 === 1 ? view.strideY / 2 : 0);
        const inViewport =
          centerX > -view.strideX &&
          centerX < viewportWidth + view.strideX &&
          centerY > -view.strideY &&
          centerY < viewportHeight + view.strideY;
        const distanceFromCenter = Math.hypot(
          centerX - viewportWidth / 2,
          centerY - viewportHeight / 2
        );
        const maxDistance =
          Math.hypot(viewportWidth / 2, viewportHeight / 2) + view.strideY;
        const enterStyle = {
          "--duration": "0.32s",
          "--delay": `${(Math.random() * FILTER_ENTER_STAGGER).toFixed(2)}s`,
        } as React.CSSProperties;
        const introStyle = filter.version > 0
          ? enterStyle
          : inViewport
          ? ({
              "--intro-from": "0",
              "--intro-y": `${(36 + Math.random() * 28).toFixed(0)}px`,
              "--intro-scale": `${(0.82 + Math.random() * 0.08).toFixed(2)}`,
              "--duration": `${(0.9 + Math.random() * 0.25).toFixed(2)}s`,
              "--delay": `${(
                (distanceFromCenter / maxDistance) * 0.5 +
                Math.random() * 0.08
              ).toFixed(2)}s`,
            } as React.CSSProperties)
          : undefined;
        return (
          <div
            key={`${ix}:${iy}:${image.src}`}
            className="canvas-item"
            data-project={image.project}
            data-src={image.src}
            style={introStyle}
            ref={(node) => {
              if (!node) return;
              const cells = cellsRef.current;
              cells.set(node, { ix, iy });
              return () => {
                cells.delete(node);
              };
            }}
          >
            <div className="fs-media">
              <Image
                src={image.src}
                width={image.width}
                height={image.height}
                alt={image.alt}
                sizes="40vw"
                loading={inViewport ? "eager" : "lazy"}
                draggable={false}
              />
            </div>
          </div>
        );
      })
    );
  }, [dims, filter]);

  return (
    <div className="c-stage">
      <div
        className={`c-gregor${hasExplored && focusedProject === null ? " is--hidden" : ""}`}
        aria-hidden={hasExplored && focusedProject === null}
      >
        <div className="c-gregor__inner align--center">
          {focusedProject ?? (hasExplored ? centerLabel : "Ian Buosi")}
        </div>
      </div>
      <SiteLogo isHidden={!hasExplored} />
      <main className="c-body">
        <section className="c-section">
          <div
            className="c-element-canvasfield"
            ref={fieldRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onPointerLeave={() => {
              setProjectFocus(null);
              onPointerEnd();
            }}
            onPointerOver={onPointerOver}
            onClickCapture={onClickCapture}
            onClick={onFieldClick}
          >
            {tiles}
          </div>
        </section>
      </main>
      <ProjectIndex
        category={index.category}
        isOpen={index.isOpen}
        onPointerEnter={keepIndexOpen}
        onPointerLeave={closeIndexSoon}
        onHover={setProjectFocus}
        onOpen={showProject}
      />
      <CategoryFilter
        selected={selectedCategory}
        onSelect={selectCategory}
        onPreview={previewCategory}
      />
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
