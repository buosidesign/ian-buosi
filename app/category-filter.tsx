"use client";

import { categories } from "./project-categories";
import type { Category } from "./project-categories";

export const FILTER_LEAVE_DURATION = 220;

export function CategoryFilter({
  selected,
  onSelect,
}: {
  selected: Category | null;
  onSelect: (category: Category | null) => void;
}) {
  return (
    <div className="c-filter" role="group" aria-label="Filter projects">
      {[null, ...categories].map((category) => (
        <button
          key={category ?? "All"}
          type="button"
          className={`c-filter__item${
            category === selected ? " is--active" : ""
          }`}
          aria-pressed={category === selected}
          onClick={() => onSelect(category)}
        >
          {category ?? "All"}
        </button>
      ))}
    </div>
  );
}
