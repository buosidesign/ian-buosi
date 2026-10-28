const fontCssUrl = "https://fonts.googleapis.com/css2?family=Archivo:wght@800&text=";

export async function loadArchivo(text: string) {
  const css = await fetch(fontCssUrl + encodeURIComponent(text)).then((response) => response.text());
  const fontUrl = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  if (!fontUrl) throw new Error("Archivo font URL not found");
  return fetch(fontUrl).then((response) => response.arrayBuffer());
}
