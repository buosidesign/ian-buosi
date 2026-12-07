import { ImageResponse } from "next/og";
import { brandFontName, loadBrandFont } from "./brand-font";
import { colorDark, colorLight, siteName } from "./site";

export const ogImage = { url: "/og.png", width: 1200, height: 630, alt: siteName, type: "image/png" };

export async function renderOgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: colorLight,
          color: colorDark,
          fontFamily: brandFontName,
          fontSize: 148,
        }}
      >
        {siteName}
      </div>
    ),
    {
      width: ogImage.width,
      height: ogImage.height,
      fonts: [{ name: brandFontName, data: await loadBrandFont(siteName), weight: 400 }],
    },
  );
}
