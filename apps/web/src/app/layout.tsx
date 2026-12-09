import type { Metadata, Viewport } from "next";
import { DM_Sans, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getSiteOrigin } from "@/lib/seo/canonical-url";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0B302A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteOrigin()),
  title: {
    default: "Kivora — Global Climate Intelligence & Resilience Platform",
    template: "%s | Kivora",
  },
  description:
    "Changing the Future Is Our Mission. Kivora connects environmental observations, site vulnerabilities, and resilience actions in one auditable platform.",
  applicationName: "Kivora",
  authors: [{ name: "Md Shabbir Mia", url: "https://github.com/shabbirmai124/Kivora" }],
  creator: "Md Shabbir Mia",
  publisher: "Kivora",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/brand/favicon.svg", type: "image/svg+xml" }],
    shortcut: "/brand/favicon.svg",
  },
  openGraph: {
    type: "website",
    siteName: "Kivora",
    title: "Kivora — Global Climate Intelligence & Resilience Platform",
    description:
      "Changing the Future Is Our Mission. Turn environmental intelligence into measurable action across properties and facilities.",
    images: [
      {
        url: "/brand/og-social.png",
        width: 1440,
        height: 900,
        alt: "Kivora Climate Intelligence & Resilience Platform",
      },
      {
        url: "/brand/og-default.svg",
        width: 1200,
        height: 630,
        alt: "Kivora Climate Intelligence Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kivora — Global Climate Intelligence & Resilience Platform",
    description:
      "Changing the Future Is Our Mission. Turn environmental intelligence into measurable action across properties and facilities.",
    images: ["/brand/og-social.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#F2F6F1] text-[#16231E] antialiased">{children}</body>
    </html>
  );
}
