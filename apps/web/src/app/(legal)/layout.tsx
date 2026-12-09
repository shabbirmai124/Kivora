import React from "react";
import Link from "next/link";
import { FileCheck2, LockKeyhole, Shield, Cookie } from "lucide-react";
import { MarketingHeader } from "@/components/marketing/layout/marketing-header";
import { MarketingFooter } from "@/components/marketing/layout/marketing-footer";

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy", icon: Shield },
  { href: "/terms", label: "Terms & Conditions", icon: FileCheck2 },
  { href: "/cookies", label: "Cookie & Storage Policy", icon: Cookie },
  { href: "/security", label: "Security & Governance", icon: LockKeyhole },
];

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F2F6F1] text-[#16231E]">
      <MarketingHeader />
      <div className="border-b border-[#DFE7E0] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
            Kivora Legal &amp; Trust Center
          </div>
          <nav aria-label="Legal documents navigation" className="flex flex-wrap items-center gap-2">
            {LEGAL_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#DFE7E0] bg-[#F2F6F1] px-3 py-1.5 text-xs font-medium text-[#0B302A] transition hover:border-[#245D4D] hover:bg-white"
                >
                  <Icon className="h-3.5 w-3.5 text-[#245D4D]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {children}
      </main>
      <MarketingFooter />
    </div>
  );
}
