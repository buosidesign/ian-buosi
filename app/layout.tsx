import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { ogImage } from "./seo/og-image";
import { PersonJsonLd } from "./seo/person-json-ld";
import { colorLight, siteDescription, siteName, siteUrl } from "./seo/site";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} — Photographer & Director`,
    template: `%s — ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  keywords: [
    "Ian Buosi",
    "photographer",
    "director",
    "New York photographer",
    "Brazilian photographer",
    "fashion photography",
    "music photography",
    "commercial campaigns",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-video-preview": -1, "max-snippet": -1 },
  },
  icons: {
    icon: [{ url: "/icon.png", type: "image/png", sizes: "64x64" }],
    apple: [{ url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" }],
  },
  openGraph: { siteName, type: "website", locale: "en_US", url: "/", images: [ogImage] },
  twitter: { card: "summary_large_image", images: [ogImage] },
  formatDetection: { email: false, address: false, telephone: false },
};

export const viewport: Viewport = {
  themeColor: colorLight,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="home">
        <PersonJsonLd />
        {children}
      </body>
    </html>
  );
}
