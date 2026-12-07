export const brandFontName = "IBM Plex Mono";

const fontCssUrl = "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400&text=";

export async function loadBrandFont(text: string) {
  const css = await fetch(fontCssUrl + encodeURIComponent(text)).then((response) => response.text());
  const fontUrl = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  if (!fontUrl) throw new Error(`${brandFontName} font URL not found`);
  return fetch(fontUrl).then((response) => response.arrayBuffer());
}
