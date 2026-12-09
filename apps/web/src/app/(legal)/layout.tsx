import React from "react";
import { MarketingHeader } from "@/components/marketing/layout/marketing-header";
import { MarketingFooter } from "@/components/marketing/layout/marketing-footer";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F2F6F1] text-[#16231E]">
      <MarketingHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6 lg:py-20">{children}</main>
      <MarketingFooter />
    </div>
  );
}
