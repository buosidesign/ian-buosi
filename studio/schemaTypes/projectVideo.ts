import { PlayIcon } from "@sanity/icons/Play";
import { defineField, defineType } from "sanity";
import type { FileValue, ValidationContext } from "sanity";
import { apiVersion, maxVideoBytes } from "../env";

async function warnWhenTooLarge(value: FileValue | undefined, context: ValidationContext) {
  const assetId = value?.asset?._ref;
  if (!assetId) return true;
  const size = await context
    .getClient({ apiVersion })
    .fetch<number | null>(`*[_id == $assetId][0].size`, { assetId });
  if (!size || size <= maxVideoBytes) return true;
  return `This video is ${Math.round(size / 1024 / 1024)} MB. Videos over 24 MB are streamed from Sanity and use up the monthly bandwidth. Compress it below 24 MB if you can.`;
}

export const projectVideo = defineType({
  name: "projectVideo",
  title: "Video",
  type: "object",
  icon: PlayIcon,
  fields: [
    defineField({
      name: "video",
      title: "Video",
      type: "file",
      options: { accept: "video/*" },
      validation: (rule) => [rule.required(), rule.custom(warnWhenTooLarge).warning()],
    }),
    defineField({
      name: "poster",
      title: "Cover image",
      description: "Shown before the video plays.",
      type: "image",
    }),
  ],
  preview: {
    select: { filename: "video.asset.originalFilename", poster: "poster" },
    prepare: ({ filename, poster }) => ({
      title: filename ?? "Video",
      media: poster ?? PlayIcon,
    }),
  },
});
