import { ImagesIcon } from "@sanity/icons/Images";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { defineArrayMember, defineField, defineType } from "sanity";
import { ImagesBulkUploadInput, VideosBulkUploadInput } from "../components/BulkUploadInput";
import { categories } from "./categories";

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  icon: ImagesIcon,
  orderings: [orderRankOrdering],
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      description: "The project's web address, e.g. ianbuosi.com/projects/dior.",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: { list: [...categories], layout: "radio", direction: "horizontal" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "images",
      title: "Images",
      description: "Drag to reorder.",
      type: "array",
      options: { layout: "grid" },
      components: { input: ImagesBulkUploadInput },
      of: [
        defineArrayMember({
          type: "image",
          fields: [
            defineField({
              name: "alt",
              title: "Description",
              description: "For screen readers and search engines. Leave empty to use the project title.",
              type: "string",
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "videos",
      title: "Videos",
      description: "Drag to reorder.",
      type: "array",
      components: { input: VideosBulkUploadInput },
      of: [defineArrayMember({ type: "projectVideo" })],
    }),
    orderRankField({ type: "project" }),
  ],
  preview: {
    select: { title: "title", category: "category", media: "images.0" },
    prepare: ({ title, category, media }) => ({ title, subtitle: category, media }),
  },
});
