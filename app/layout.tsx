import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import { ogImage } from "./seo/og-image";
import { PersonJsonLd } from "./seo/person-json-ld";
import { colorDark, colorLight, homeTitle, siteDescription, siteName, siteUrl } from "./seo/site";
import { themeBootScript } from "./theme";
import "./globals.css";

const plexMono = IBM_Plex_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-plex-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: homeTitle,
    template: `%s - ${siteName}`,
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
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.png", type: "image/png", sizes: "96x96" },
    ],
    apple: [{ url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" }],
  },
  openGraph: { siteName, type: "website", locale: "en_US", url: "/", images: [ogImage] },
  twitter: { card: "summary_large_image", images: [ogImage] },
  formatDetection: { email: false, address: false, telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: colorLight },
    { media: "(prefers-color-scheme: dark)", color: colorDark },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plexMono.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="home">
        <PersonJsonLd />
        {children}
      </body>
    </html>
  );
}
