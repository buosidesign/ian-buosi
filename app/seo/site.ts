import { siteContent } from "../content/site-content";

export const siteUrl = "https://ianbuosi.com";
export const siteName = "Ian Buosi";
export const siteDescription = siteContent.settings.description;
export const instagramUrl = siteContent.settings.instagram;
export const contactEmail = siteContent.settings.email;
export const colorDark = "#1A1A1A";
export const colorLight = "#F2F2F2";
export const homeTitle = `${siteName} - Photographer & Director`;

export function pageTitle(title: string) {
  return `${title} - ${siteName}`;
}
export const personId = `${siteUrl}/#person`;
export const websiteId = `${siteUrl}/#website`;

export function absoluteUrl(pathOrUrl: string) {
  return pathOrUrl.startsWith("http") ? pathOrUrl : `${siteUrl}${pathOrUrl}`;
}
