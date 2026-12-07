import { icoFromPng } from "../seo/ico";
import { renderInitialsIcon } from "../seo/initials-icon";

export const dynamic = "force-static";

const faviconSize = 48;

export async function GET() {
  const png = new Uint8Array(await (await renderInitialsIcon(faviconSize)).arrayBuffer());
  return new Response(icoFromPng(png, faviconSize), { headers: { "Content-Type": "image/x-icon" } });
}
