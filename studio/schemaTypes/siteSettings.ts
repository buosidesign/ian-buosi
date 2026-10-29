import { CogIcon } from "@sanity/icons/Cog";
import { defineArrayMember, defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  icon: CogIcon,
  fields: [
    defineField({
      name: "bio",
      title: "About text",
      type: "array",
      of: [
        defineArrayMember({
          type: "block",
          styles: [],
          lists: [],
          marks: { decorators: [], annotations: [] },
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "email",
      title: "Contact email",
      type: "string",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "instagram",
      title: "Instagram link",
      type: "url",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Search description",
      description: "Shown under the site name in Google and in link previews. Around 150 characters.",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required().max(200),
    }),
  ],
  preview: {
    prepare: () => ({ title: "Site settings" }),
  },
});
