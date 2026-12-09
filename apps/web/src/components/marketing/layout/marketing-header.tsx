import React from "react";
import Link from "next/link";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { AnnouncementBar } from "./announcement-bar";
import { DesktopNavigation } from "./desktop-navigation";
import { MobileNavigation } from "./mobile-navigation";
import { RouteTabBar } from "./route-tab-bar";

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#DFE7E0] bg-white/95 backdrop-blur-md">
      <AnnouncementBar />
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 lg:gap-6">
          <BrandLockup href="/" />
          <DesktopNavigation />
        </div>

        <div className="hidden items-center gap-2 md:flex shrink-0">
          <Link
            href="/login"
            className="whitespace-nowrap rounded-md px-2.5 py-1.5 text-[13px] font-medium text-[#16231E] transition hover:bg-[#F2F6F1]"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="whitespace-nowrap rounded-md border border-[#DFE7E0] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#0B302A] transition hover:border-[#245D4D] hover:bg-[#F2F6F1]"
          >
            Workspace
          </Link>
          <Link
            href="/request-demo"
            className="whitespace-nowrap rounded-md bg-[#0B302A] px-3.5 py-1.5 text-[13px] font-semibold text-white transition hover:bg-[#245D4D]"
          >
            Request Demo
          </Link>
        </div>

        <MobileNavigation />
      </div>
      <RouteTabBar />
    </header>
  );
}
