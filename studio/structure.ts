import { CogIcon } from "@sanity/icons/Cog";
import { ImagesIcon } from "@sanity/icons/Images";
import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import type { StructureResolver } from "sanity/structure";

export const siteSettingsId = "siteSettings";

export const structure: StructureResolver = (S, context) =>
  S.list()
    .title("Content")
    .items([
      orderableDocumentListDeskItem({
        type: "project",
        title: "Projects",
        icon: ImagesIcon,
        S,
        context,
      }),
      S.divider(),
      S.listItem()
        .title("Site settings")
        .id(siteSettingsId)
        .icon(CogIcon)
        .child(S.document().schemaType("siteSettings").documentId(siteSettingsId)),
    ]);
