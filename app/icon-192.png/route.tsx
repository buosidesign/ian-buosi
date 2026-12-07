import { renderInitialsIcon } from "../seo/initials-icon";

export const dynamic = "force-static";

export function GET() {
  return renderInitialsIcon(192);
}
