"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  Building2,
  CalendarCheck,
  CheckSquare,
  FileText,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Shield,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { clearAuthSession, getStoredSession, getStoredToken } from "@/lib/api";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/map", label: "RiskMap", icon: MapIcon },
  { href: "/dashboard/properties", label: "Properties", icon: Building2 },
  { href: "/dashboard/actions", label: "Action planner", icon: CheckSquare },
  { href: "/dashboard/inspections", label: "Inspections", icon: CalendarCheck },
  { href: "/dashboard/reports", label: "Reports", icon: FileText },
  { href: "/dashboard/organization", label: "Organization & security", icon: Shield },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [orgName, setOrgName] = useState("Workspace");
  const [userName, setUserName] = useState("Workspace member");
  const [userRole, setUserRole] = useState("member");

  useEffect(() => {
    if (!getStoredToken()) {
      router.replace("/login");
      return;
    }
    const session = getStoredSession();
    if (session) {
      setOrgName(session.organization.name);
      setUserName(session.user.full_name);
      setUserRole(session.role);
    }
    setReady(true);
  }, [router]);

  function handleSignOut() {
    clearAuthSession();
    router.push("/login");
  }

  if (!ready) {
    return <div className="flex min-h-screen items-center justify-center bg-[#f5f7f6] text-sm text-slate-500">Loading your workspace…</div>;
  }

  const initials = userName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const currentLabel = NAV_ITEMS.find((item) => item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href))?.label ?? "Workspace";

  return (
    <div className="min-h-screen bg-[#f5f7f6] lg:flex">
      <aside className="flex shrink-0 flex-col border-b border-slate-200 bg-white lg:min-h-screen lg:w-[252px] lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-5 lg:px-6">
          <Link href="/dashboard" aria-label="Kivora workspace home"><BrandLogo /></Link>
          <button onClick={handleSignOut} className="rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 lg:hidden">Sign out</button>
        </div>

        <div className="mx-4 mb-6 rounded-lg border border-emerald-100 bg-emerald-50/70 px-3.5 py-3 lg:mx-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-emerald-800/70">Current workspace</p>
          <p className="mt-1 truncate text-sm font-semibold text-slate-900">{orgName}</p>
          <p className="mt-1 text-xs capitalize text-slate-500">{userRole} access</p>
        </div>

        <div className="px-3 lg:px-4">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Workspace</p>
          <nav aria-label="Workspace navigation" className="flex gap-1 overflow-x-auto pb-3 lg:flex-col lg:overflow-visible">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
              return (
                <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-[13px] font-medium transition-colors ${active ? "bg-emerald-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`}>
                  <Icon className="h-4 w-4" strokeWidth={1.8} />{item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto hidden border-t border-slate-100 p-4 lg:block">
          <div className="flex items-center gap-3 px-2 py-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">{initials || "KM"}</span>
            <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-800">{userName}</p><p className="truncate text-[11px] capitalize text-slate-500">{userRole}</p></div>
            <button onClick={handleSignOut} aria-label="Sign out" title="Sign out" className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"><LogOut className="h-4 w-4" /></button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-xs text-slate-500"><span>{orgName}</span><span className="text-slate-300">/</span><span className="font-medium text-slate-800">{currentLabel}</span></div>
            <div className="hidden max-w-[45%] truncate text-xs text-slate-500 sm:block">{userName}</div>
          </div>
        </header>
        <div role="note" className="border-b border-amber-200 bg-amber-50/90 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] items-start gap-2.5 text-xs leading-5 text-amber-950"><AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" /><span>Planning information only. Follow official local emergency alerts and response guidance during severe weather.</span></div>
        </div>
        <main className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">{children}</main>
      </div>
    </div>
  );
}
