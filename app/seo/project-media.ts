import { siteContent } from "../content/site-content";
import { absoluteUrl } from "./site";

export function projectImageUrls(title: string) {
  return siteContent.images.filter((image) => image.project === title).map((image) => absoluteUrl(image.src));
}
