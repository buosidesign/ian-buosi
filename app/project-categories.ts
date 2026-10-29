import { siteContent } from "./content/site-content";

export const categories = ["Fashion", "Editorial", "Commercial", "Music"] as const;

export type Category = (typeof categories)[number];

export const projectCategory: Record<string, Category> = Object.fromEntries(
  siteContent.projects.map(({ title, category }) => [title, category]),
);
