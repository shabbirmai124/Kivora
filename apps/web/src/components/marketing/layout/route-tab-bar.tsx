"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpen,
  Building2,
  Compass,
  Database,
  FileCheck2,
  Home,
  LockKeyhole,
  Mail,
  Map as MapIcon,
  Layers,
} from "lucide-react";

const PAGE_TABS = [
  { label: "Home", href: "/", icon: Home, exact: true },
  { label: "Platform", href: "/platform", icon: Layers, exact: true },
  { label: "RiskMap", href: "/platform/risk-map", icon: MapIcon },
  { label: "Intelligence", href: "/platform/intelligence", icon: Activity },
  { label: "Assessments", href: "/platform/assessments", icon: FileCheck2 },
  { label: "Solutions", href: "/solutions", icon: Building2 },
  { label: "Data & Sources", href: "/data-and-methodology", icon: Database },
  { label: "Security", href: "/security", icon: LockKeyhole },
  { label: "Resources", href: "/resources", icon: Compass },
  { label: "Docs", href: "/documentation", icon: BookOpen },
  { label: "Contact", href: "/contact", icon: Mail },
];

export function RouteTabBar() {
  const pathname = usePathname();

  return (
    <div className="border-t border-[#DFE7E0] bg-[#F2F6F1]/80">
      <nav
        aria-label="Dedicated section pages"
        className="mx-auto flex max-w-[1280px] items-center gap-1 overflow-x-auto px-4 py-1.5 sm:px-6 lg:px-8 no-scrollbar"
      >
        {PAGE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.exact
            ? pathname === tab.href
            : pathname === tab.href || pathname.startsWith(`${tab.href}/`);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`group inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-200 whitespace-nowrap ${
                active
                  ? "bg-[#0B302A] text-white shadow-sm"
                  : "text-[#64736B] hover:bg-white hover:text-[#0B302A]"
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 transition-transform duration-300 group-hover:scale-110 ${
                  active ? "text-[#BBD8C4]" : "text-[#245D4D]"
                }`}
              />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
