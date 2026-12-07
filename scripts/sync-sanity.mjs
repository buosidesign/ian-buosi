import { createWriteStream } from "node:fs";
import { cp, mkdir, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const projectId = "2iuu694m";
const dataset = "production";
const apiVersion = "2025-08-15";
const maxEdge = 1600;
const maxStaticVideoBytes = 24 * 1024 * 1024;
const batchSize = 5;
const imageParams = `w=${maxEdge}&h=${maxEdge}&fit=max&fm=webp&q=82`;

const rootDir = path.resolve(import.meta.dirname, "..");
const mediaDir = path.join(rootDir, ".sanity-media");
const exportedMediaDir = path.join(rootDir, "out", "media");
const contentFile = path.join(rootDir, "app", "content", "site-content.json");
const mode = process.argv.includes("--remote") ? "remote" : process.argv.includes("--copy") ? "copy" : "local";

const query = `{
  "settings": *[_id == "siteSettings"][0]{
    "bio": bio[_type == "block"]{ "text": pt::text(@) },
    email,
    instagram,
    description
  },
  "projects": *[_type == "project" && defined(title) && defined(category)] | order(orderRank) {
    title,
    "slug": slug.current,
    category,
    "images": images[defined(asset)]{
      alt,
      "asset": asset->{ _id, url, extension, "width": metadata.dimensions.width, "height": metadata.dimensions.height }
    },
    "videos": videos[defined(video.asset)]{
      "file": video.asset->{ _id, url, size, extension },
      "poster": poster.asset->{ _id, url, extension, "width": metadata.dimensions.width, "height": metadata.dimensions.height }
    }
  }
}`;

async function fetchContent() {
  const url = new URL(`https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${dataset}`);
  url.searchParams.set("query", query);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Sanity query failed: ${response.status} ${await response.text()}`);
  const { result } = await response.json();
  if (!result.settings) throw new Error("Site settings are missing in Sanity");
  const bio = (result.settings.bio ?? []).map(({ text }) => text.trim()).filter(Boolean);
  return { ...result, settings: { ...result.settings, bio } };
}

function slugify(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function fittedSize(width, height) {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

function isServableAsIs(asset) {
  return asset.extension === "webp" && Math.max(asset.width, asset.height) <= maxEdge;
}

function imageFile(asset) {
  const url = isServableAsIs(asset) ? asset.url : `${asset.url}?${imageParams}`;
  return { name: `${asset._id}-${maxEdge}.webp`, url };
}

function videoFile(file) {
  return { name: `${file._id}.${file.extension}`, url: file.url };
}

async function exists(filePath) {
  return stat(filePath).then(() => true, () => false);
}

async function download({ name, url }) {
  const target = path.join(mediaDir, name);
  if (await exists(target)) return false;
  const response = await fetch(url, { headers: { Accept: "image/webp,*/*" } });
  if (!response.ok || !response.body) throw new Error(`Download failed (${response.status}): ${url}`);
  const partial = `${target}.part`;
  await pipeline(Readable.fromWeb(response.body), createWriteStream(partial));
  await rename(partial, target);
  return true;
}

function uniqueByName(files) {
  return [...new Map(files.map((file) => [file.name, file])).values()];
}

async function downloadAll(allFiles) {
  const files = uniqueByName(allFiles);
  let downloaded = 0;
  for (let start = 0; start < files.length; start += batchSize) {
    const results = await Promise.all(files.slice(start, start + batchSize).map(download));
    downloaded += results.filter(Boolean).length;
  }
  return downloaded;
}

async function removeStale(keep) {
  const names = await readdir(mediaDir);
  const stale = names.filter((name) => !keep.has(name));
  await Promise.all(stale.map((name) => rm(path.join(mediaDir, name))));
  return stale.length;
}

function toSiteContent({ settings, projects }, isRemote) {
  const files = [];
  const warnings = [];
  const localImage = (asset) => {
    const file = imageFile(asset);
    files.push(file);
    return { src: isRemote ? file.url : `/media/${file.name}`, ...fittedSize(asset.width, asset.height) };
  };
  const images = projects.flatMap((project) =>
    (project.images ?? []).map((image, index) => ({
      ...localImage(image.asset),
      assetId: image.asset._id,
      alt: image.alt?.trim() || `${project.title} by Ian Buosi, photo ${index + 1}`,
      project: project.title,
    })),
  );
  const videos = projects.flatMap((project) =>
    (project.videos ?? []).map((video) => {
      const poster = video.poster ? localImage(video.poster) : null;
      const isStatic = video.file.size <= maxStaticVideoBytes && !isRemote;
      if (isStatic) files.push(videoFile(video.file));
      else if (!isRemote) warnings.push(`${project.title}: ${Math.round(video.file.size / 1024 / 1024)} MB video is served from Sanity's CDN`);
      return {
        src: isStatic ? `/media/${videoFile(video.file).name}` : video.file.url,
        poster: poster?.src ?? null,
        width: poster?.width ?? null,
        height: poster?.height ?? null,
        project: project.title,
      };
    }),
  );
  return {
    content: {
      settings,
      projects: projects.map(({ title, slug, category }) => ({ title, slug: slug ?? slugify(title), category })),
      images,
      videos,
    },
    files,
    warnings,
  };
}

async function writeContent(content) {
  await mkdir(path.dirname(contentFile), { recursive: true });
  await writeFile(contentFile, `${JSON.stringify(content, null, 2)}\n`);
}

function summary(content) {
  return `${content.projects.length} projects, ${content.images.length} images, ${content.videos.length} videos`;
}

async function syncRemote() {
  const { content } = toSiteContent(await fetchContent(), true);
  await writeContent(content);
  console.log(`Sanity sync (remote media): ${summary(content)}.`);
}

async function syncLocal() {
  const { content, files, warnings } = toSiteContent(await fetchContent(), false);
  await mkdir(mediaDir, { recursive: true });
  const downloaded = await downloadAll(files);
  const removed = await removeStale(new Set(files.map(({ name }) => name)));
  await writeContent(content);
  console.log(`Sanity sync: ${summary(content)}. Downloaded ${downloaded} new files, removed ${removed} unused.`);
  warnings.forEach((warning) => console.warn(`Warning: ${warning}`));
}

async function copyMediaIntoExport() {
  await rm(exportedMediaDir, { recursive: true, force: true });
  await cp(mediaDir, exportedMediaDir, { recursive: true });
  console.log(`Copied ${(await readdir(exportedMediaDir)).length} media files into out/media.`);
}

const run = { remote: syncRemote, local: syncLocal, copy: copyMediaIntoExport };

await run[mode]();
