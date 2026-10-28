import { ImageResponse } from "next/og";
import { loadArchivo } from "./archivo-font";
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
          fontFamily: "Archivo",
          fontSize: size * 0.56,
          letterSpacing: size * -0.02,
        }}
      >
        {initials}
      </div>
    ),
    {
      width: size,
      height: size,
      fonts: [{ name: "Archivo", data: await loadArchivo(initials), weight: 800 }],
    },
  );
}
