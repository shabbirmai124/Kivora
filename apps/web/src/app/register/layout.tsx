import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Organization Workspace",
  description: "Register a multi-tenant Kivora organization workspace.",
  robots: { index: false, follow: false },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
