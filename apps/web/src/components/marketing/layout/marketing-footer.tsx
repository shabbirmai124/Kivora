import React from "react";
import Link from "next/link";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { FOOTER_COLUMNS } from "@/design-system/navigation";

export function MarketingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#18483E] bg-[#0B302A] text-white">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_2fr]">
          <div className="max-w-sm">
            <BrandLockup href="/" dark showTagline />
            <p className="mt-4 text-sm font-medium text-[#BBD8C4]">
              Changing the Future Is Our Mission.
            </p>
            <p className="mt-3 text-xs leading-6 text-white/75">
              Kivora connects environmental observations, building vulnerabilities, operational action tracking, and audit-ready resilience documentation for property and operations teams.
            </p>
            <div className="mt-5 rounded-lg border border-white/15 bg-white/5 p-3.5 text-xs leading-5 text-white/80">
              Planning support notice: Kivora provides analytical environmental indicators and preparedness tracking. Always follow official government civil-defense and meteorological warnings.
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#BBD8C4]">
                  {col.title}
                </h2>
                <ul className="mt-3.5 space-y-2.5 text-xs">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-white/80 transition hover:text-white hover:underline underline-offset-4"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/15 pt-7 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>&copy; {year} Kivora.</span>
            <span>Created by Md Shabbir Mia</span>
            <a href="mailto:shabbirmia520@gmail.com" className="text-[#BBD8C4] hover:underline">
              shabbirmia520@gmail.com
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms &amp; Conditions
            </Link>
            <Link href="/cookies" className="hover:text-white">
              Cookie Notice
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
