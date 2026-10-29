import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { media } from "sanity-plugin-media";
import { dataset, projectId } from "./env";
import { schemaTypes } from "./schemaTypes";
import { siteSettingsId, structure } from "./structure";

const singletonActions = new Set(["publish", "discardChanges", "restore"]);

export default defineConfig({
  name: "default",
  title: "Ian Buosi",
  projectId,
  dataset,
  plugins: [structureTool({ structure }), media()],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({ schemaType }) => schemaType !== "siteSettings"),
  },
  document: {
    actions: (actions, { documentId }) =>
      documentId === siteSettingsId
        ? actions.filter(({ action }) => action && singletonActions.has(action))
        : actions,
    newDocumentOptions: (options) => options.filter(({ templateId }) => templateId !== "siteSettings"),
  },
});
