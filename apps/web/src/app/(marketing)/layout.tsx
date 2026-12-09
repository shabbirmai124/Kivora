import React from "react";
import { MarketingHeader } from "@/components/marketing/layout/marketing-header";
import { MarketingFooter } from "@/components/marketing/layout/marketing-footer";
import { CookieConsentBanner } from "@/components/marketing/layout/cookie-consent-banner";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F2F6F1] text-[#16231E]">
      <MarketingHeader />
      <main className="flex-1">{children}</main>
      <MarketingFooter />
      <CookieConsentBanner />
    </div>
  );
}
