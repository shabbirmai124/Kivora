import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kivora — Resilience Workspace",
  description: "Changing the Future Is Our Mission. Understand exposure, coordinate resilience work, and document progress with Kivora.",
  creator: "Md Shabbir Mia",
  publisher: "Kivora",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
