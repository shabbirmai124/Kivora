"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  Bell,
  Box,
  Building2,
  CalendarCheck,
  CheckSquare,
  FileSearch,
  FileText,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Menu,
  Search,
  Settings,
  Shield,
  Wrench,
  X,
} from "lucide-react";
import { BrandLockup } from "@/components/brand/brand-lockup";
import {
  apiFetch,
  fetchCurrentSession,
  getStoredSession,
  logoutSession,
} from "@/lib/api";
import type { NotificationItemOut, SearchResultItem } from "@/lib/types";

interface NavSection {
  title: string;
  items: Array<{ href: string; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }>;
}

const WORKSPACE_SECTIONS: NavSection[] = [
  {
    title: "Intelligence",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/map", label: "RiskMap", icon: MapIcon },
      { href: "/dashboard/properties", label: "Properties", icon: Building2 },
      { href: "/dashboard/assets", label: "Assets", icon: Box },
      { href: "/dashboard/assessments", label: "Assessments", icon: Activity },
    ],
  },
  {
    title: "Operations",
    items: [
      { href: "/dashboard/findings", label: "Findings", icon: FileSearch },
      { href: "/dashboard/actions", label: "Action planner", icon: CheckSquare },
      { href: "/dashboard/inspections", label: "Inspections", icon: CalendarCheck },
      { href: "/dashboard/maintenance", label: "Maintenance", icon: Wrench },
      { href: "/dashboard/reports", label: "Reports & Analytics", icon: FileText },
    ],
  },
  {
    title: "Governance",
    items: [
      { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
      { href: "/dashboard/organization", label: "Team & Security", icon: Shield },
      { href: "/dashboard/settings", label: "Settings", icon: Settings },
    ],
  },
];

const ALL_NAV_ITEMS = WORKSPACE_SECTIONS.flatMap((s) => s.items);

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [orgName, setOrgName] = useState("Workspace");
  const [userName, setUserName] = useState("Workspace member");
  const [userRole, setUserRole] = useState("member");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);

  const [notifications, setNotifications] = useState<NotificationItemOut[]>([]);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  const loadNotifications = useCallback(async () => {
    try {
      const items = await apiFetch<NotificationItemOut[]>("/notifications");
      setNotifications(items);
    } catch {
      // Ignore silent header poll failure
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function verifySession() {
      const cached = getStoredSession();
      if (cached && active) {
        setOrgName(cached.organization.name);
        setUserName(cached.user.full_name);
        setUserRole(cached.role);
      }

      const verified = await fetchCurrentSession();
      if (!active) return;

      if (!verified) {
        router.replace("/login");
        return;
      }

      setOrgName(verified.organization.name);
      setUserName(verified.user.full_name);
      setUserRole(verified.role);
      setReady(true);
      void loadNotifications();
    }

    void verifySession();
    return () => {
      active = false;
    };
  }, [router, loadNotifications]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await apiFetch<SearchResultItem[]>(`/search?q=${encodeURIComponent(trimmed)}`);
        setSearchResults(res);
        setSearchOpen(true);
      } catch {
        setSearchResults([]);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  async function markAllNotificationsRead() {
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    if (unreadIds.length === 0) return;
    try {
      await apiFetch("/notifications", {
        method: "POST",
        body: JSON.stringify({ notification_ids: unreadIds }),
      });
      await loadNotifications();
    } catch {
      // Ignore
    }
  }

  async function handleSignOut() {
    setReady(false);
    await logoutSession();
    router.replace("/login");
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F2F6F1] text-sm text-[#64736B]">
        Loading your workspace…
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;
  const initials = userName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const currentLabel =
    ALL_NAV_ITEMS.find((item) =>
      item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href)
    )?.label ?? "Workspace";

  function renderSidebarContent() {
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#DFE7E0]">
          <BrandLockup href="/dashboard" ariaLabel="Kivora workspace home" />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close workspace navigation"
            className="rounded-md p-1.5 text-[#64736B] hover:bg-[#F2F6F1] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mx-4 my-4 rounded-lg border border-[#BBD8C4] bg-[#F2F6F1] px-3.5 py-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#245D4D]">
            Organization Workspace
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold text-[#0B302A]">{orgName}</p>
          <p className="mt-0.5 text-[11px] capitalize text-[#64736B]">{userRole} access</p>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto px-3 pb-4 space-y-5">
          {WORKSPACE_SECTIONS.map((sec) => (
            <div key={sec.title}>
              <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#64736B]">
                {sec.title}
              </p>
              <div className="space-y-0.5">
                {sec.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/dashboard"
                      ? pathname === item.href
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between rounded-md px-3 py-2 text-[13px] font-medium transition-colors ${
                        active
                          ? "bg-[#0B302A] text-white"
                          : "text-[#16231E] hover:bg-[#F2F6F1] hover:text-[#0B302A]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                        <span>{item.label}</span>
                      </span>
                      {item.href === "/dashboard/notifications" && unreadCount > 0 ? (
                        <span
                          className={`font-mono text-[10px] font-semibold tabular-nums ${
                            active ? "text-[#BBD8C4]" : "text-[#C64D4D]"
                          }`}
                        >
                          {unreadCount}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-[#DFE7E0] p-4 space-y-2">
          <div className="flex items-center gap-3 px-1">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#0B302A] text-xs font-semibold text-white">
              {initials || "KM"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#0B302A]">{userName}</p>
              <p className="truncate text-[11px] capitalize text-[#64736B]">{userRole}</p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-md p-1.5 text-[#64736B] hover:bg-[#F2F6F1] hover:text-[#0B302A]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <Link
            href="/"
            className="block rounded-md px-2 py-1.5 text-[11px] font-medium text-[#64736B] hover:bg-[#F2F6F1] hover:text-[#0B302A]"
          >
            &larr; Public Corporate Website
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F2F6F1] lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-[258px] lg:shrink-0 lg:border-r lg:border-[#DFE7E0] lg:bg-white">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Workspace menu">
          <div className="w-[272px] bg-white border-r border-[#DFE7E0] h-full shadow-xl">
            {renderSidebarContent()}
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
        </div>
      ) : null}

      <div className="min-w-0 flex-1 flex flex-col">
        <header className="sticky top-0 z-20 border-b border-[#DFE7E0] bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open workspace navigation"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DFE7E0] text-[#16231E] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2 text-xs text-[#64736B] truncate">
                <span className="hidden sm:inline truncate">{orgName}</span>
                <span className="hidden sm:inline text-[#DFE7E0]">/</span>
                <span className="font-semibold text-[#0B302A] truncate">{currentLabel}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Global Search */}
              <div ref={searchBoxRef} className="relative hidden sm:block w-56 md:w-72">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#64736B]" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => searchResults.length > 0 && setSearchOpen(true)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search properties, assets, actions..."
                  aria-label="Global workspace search"
                  className="w-full rounded-md border border-[#DFE7E0] bg-[#F2F6F1]/70 py-1.5 pl-8 pr-3 text-xs text-[#16231E] outline-none focus:border-[#245D4D] focus:bg-white"
                />
                {searchOpen ? (
                  <div className="absolute right-0 top-full z-40 mt-1.5 w-80 rounded-lg border border-[#DFE7E0] bg-white p-2 shadow-xl">
                    {searchResults.length === 0 ? (
                      <div className="px-3 py-2 text-xs text-[#64736B]">No matching workspace records.</div>
                    ) : (
                      <div className="max-h-72 overflow-y-auto divide-y divide-[#DFE7E0]">
                        {searchResults.map((res) => (
                          <Link
                            key={`${res.type}-${res.id}`}
                            href={res.href}
                            onClick={() => setSearchOpen(false)}
                            className="block px-3 py-2 hover:bg-[#F2F6F1]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#0B302A]">{res.title}</span>
                              <span className="text-[10px] font-medium uppercase text-[#245D4D]">
                                {res.type}
                              </span>
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#64736B]">{res.subtitle}</div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => setNotifDrawerOpen(true)}
                aria-label="Open notifications"
                className="relative inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DFE7E0] bg-white px-2.5 text-xs font-medium text-[#16231E] hover:bg-[#F2F6F1]"
              >
                <Bell className="h-4 w-4 text-[#245D4D]" />
                {unreadCount > 0 ? (
                  <span className="font-mono text-[11px] font-bold text-[#C64D4D] tabular-nums">
                    {unreadCount}
                  </span>
                ) : null}
              </button>

              <Link
                href="/documentation"
                aria-label="Platform documentation"
                className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DFE7E0] bg-white text-[#64736B] hover:text-[#0B302A]"
              >
                <HelpCircle className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </header>

        <div role="note" className="border-b border-[#EED39B] bg-[#FEF8EC] px-4 py-2 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] items-start gap-2 text-xs leading-5 text-[#6B4A08]">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8A5A00]" />
            <span>
              Planning information only. Follow official local emergency alerts and response guidance during severe weather.
            </span>
          </div>
        </div>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-7 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      {/* Notification Slide-over */}
      {notifDrawerOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-label="Workspace notifications">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#DFE7E0] px-5 py-4">
              <div>
                <h2 className="font-display text-base font-bold text-[#0B302A]">Workspace Notifications</h2>
                <p className="text-xs text-[#64736B]">{unreadCount} unread reminders</p>
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 ? (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="rounded border border-[#DFE7E0] px-2.5 py-1 text-[11px] font-semibold text-[#245D4D] hover:bg-[#F2F6F1]"
                  >
                    Mark all read
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setNotifDrawerOpen(false)}
                  aria-label="Close notifications"
                  className="rounded border border-[#DFE7E0] p-1.5 text-[#16231E]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#DFE7E0]">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#64736B]">
                  No overdue tasks, upcoming inspections, or alerts right now.
                </div>
              ) : (
                notifications.map((n) => (
                  <Link
                    key={n.id}
                    href={n.href}
                    onClick={() => setNotifDrawerOpen(false)}
                    className={`block px-5 py-3.5 hover:bg-[#F2F6F1] ${!n.read ? "bg-[#F2F6F1]/50" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#0B302A]">{n.title}</span>
                      <span className="text-[10px] font-semibold uppercase text-[#245D4D]">
                        {n.category}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#64736B]">{n.detail}</p>
                  </Link>
                ))
              )}
            </div>

            <div className="border-t border-[#DFE7E0] p-4 text-center">
              <Link
                href="/dashboard/notifications"
                onClick={() => setNotifDrawerOpen(false)}
                className="text-xs font-semibold text-[#0B302A] hover:underline"
              >
                Open Full Notification Centre &rarr;
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
