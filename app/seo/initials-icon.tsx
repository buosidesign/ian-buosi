import { ImageResponse } from "next/og";
import { brandFontName, loadBrandFont } from "./brand-font";
import { colorDark, colorLight } from "./site";

const initials = "IB";

export async function renderInitialsIcon(size: number) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: colorDark,
          color: colorLight,
          fontFamily: brandFontName,
          fontSize: size * 0.56,
        }}
      >
        {initials}
      </div>
    ),
    {
      width: size,
      height: size,
      fonts: [{ name: brandFontName, data: await loadBrandFont(initials), weight: 400 }],
    },
  );
}
