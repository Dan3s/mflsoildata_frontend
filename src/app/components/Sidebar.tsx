"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Lock } from "lucide-react";
import { canDownload, canUpload, canManageCatalog, isAdmin } from "@/app/lib/roles";
import Logo from "@/app/components/Logo";
import PartnerLogo from "@/app/components/PartnerLogo";
import LanguageSwitcher from "@/app/components/LanguageSwitcher";

type SidebarItem = {
  href: string;
  labelKey: string;
  icon: React.ReactNode;
  /**
   * Which role may open the section. Everyone sees every item; the ones the role does
   * not allow are shown locked, with a hint to ask an administrator for more permissions.
   */
  access?: "upload" | "download" | "review" | "admin";
};

type SidebarProps = {
  roles: string[];
  userName: string;
  primaryRole: string;
  logoutAction: () => Promise<void>;
};

const sidebarItems: SidebarItem[] = [
  {
    href: "/dashboard",
    labelKey: "nav.dashboard",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M4 4h7v7H4V4Z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M13 4h7v4h-7V4Z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M13 10h7v10h-7V10Z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M4 13h7v7H4v-7Z" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    href: "/dashboard/map",
    labelKey: "nav.map",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M9 3l6 2v14l-6-2V3Z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3 6l6 2v12L3 18V6Z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M15 5l6 2v12l-6-2V5Z" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    href: "/dashboard/visualization",
    labelKey: "nav.visualization",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M4 19h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M7 16V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M12 16V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M17 16v-9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/dashboard/upload",
    labelKey: "nav.upload",
    access: "upload",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M12 16V4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M7 9l5-5 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 20h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/dashboard/download",
    labelKey: "nav.download",
    access: "download",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M12 4v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M7 11l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 20h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/dashboard/logs",
    labelKey: "nav.logs",
    access: "review",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M8 6h11M8 12h11M8 18h11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M4 6h.01M4 12h.01M4 18h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/dashboard/users",
    labelKey: "nav.users",
    access: "admin",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="9" cy="8" r="3.25" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3.5 19a5.5 5.5 0 0 1 11 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M16 11h5M18.5 8.5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  // NOTE: the "AI" item was removed - /dashboard/ai has no page, so it was a
  // dead link in the main navigation. Restore it when the section exists.
];

export default function Sidebar({ roles, userName, primaryRole, logoutAction }: SidebarProps) {
  const pathname = usePathname();
  const t = useTranslations();
  const allowed = {
    upload: canUpload(roles),
    download: canDownload(roles),
    review: canManageCatalog(roles),
    admin: isAdmin(roles),
  };
  // The hint for a locked section floats beside the menu (position: fixed), because the
  // menu itself scrolls and would clip a tooltip drawn inside it.
  const [tip, setTip] = useState<{ top: number; left: number } | null>(null);
  const showTip = (el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    setTip({ top: rect.top + rect.height / 2, left: rect.right + 8 });
  };

  return (
    <aside className="flex h-full w-full flex-col bg-brand-900 text-brand-100">
      <div className="border-b border-white/10 px-5 py-4">
        <Link href="/" className="flex items-center gap-3">
          <Logo className="h-9 w-9" />
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold text-white">{t("common.appName")}</span>
            <span className="text-[10px] text-brand-300">{t("common.appSubtitle")}</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 text-sm">
        {sidebarItems.map((item) => {
          if (item.access && !allowed[item.access]) {
            return (
              <button
                key={item.href}
                type="button"
                aria-disabled="true"
                aria-label={`${t(item.labelKey)}. ${t("nav.lockedHint")}`}
                onMouseEnter={(e) => showTip(e.currentTarget)}
                onMouseLeave={() => setTip(null)}
                onFocus={(e) => showTip(e.currentTarget)}
                onBlur={() => setTip(null)}
                onClick={(e) => {
                  e.preventDefault();
                  showTip(e.currentTarget);
                }}
                className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-3 py-3 text-left text-brand-100/40 transition-colors hover:bg-white/5"
              >
                <span className="text-brand-300/40">{item.icon}</span>
                <span className="flex-1">{t(item.labelKey)}</span>
                <Lock className="h-3.5 w-3.5 shrink-0 text-brand-300/60" aria-hidden />
              </button>
            );
          }

          // "/dashboard" is the index route, so it must match exactly; otherwise it
          // would stay highlighted on every sub-route (e.g. /dashboard/download).
          const isIndex = item.href === "/dashboard";
          const active = isIndex
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 transition-colors ${
                active ? "bg-brand-400/20 font-medium text-white" : "text-brand-100/80 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span className={active ? "text-brand-400" : "text-brand-300"}>{item.icon}</span>
              <span>{t(item.labelKey)}</span>
            </Link>
          );
        })}
      </nav>

      {tip ? (
        <div
          role="tooltip"
          style={{ top: tip.top, left: tip.left, transform: "translateY(-50%)" }}
          className="pointer-events-none fixed z-50 max-w-[16rem] rounded-lg bg-gray-900 px-3 py-2 text-xs font-medium leading-snug text-white shadow-lg"
        >
          {t("nav.lockedHint")}
        </div>
      ) : null}

      <div className="border-t border-white/10 p-4">
        <div className="mb-4 flex items-center justify-center rounded-2xl border border-brand-700 bg-brand-800 p-3">
          <PartnerLogo className="h-7" />
        </div>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-medium text-brand-200">{t("common.language")}</span>
          <LanguageSwitcher />
        </div>
        <div className="rounded-2xl border border-brand-700 bg-brand-800 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-400 font-semibold text-brand-900">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-white">{userName}</div>
              <div className="inline-flex rounded-full bg-brand-400 px-2 py-0.5 text-xs font-semibold text-brand-900">{primaryRole}</div>
            </div>
          </div>
          <form action={logoutAction} className="mt-3">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand-400/60 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-400 hover:text-brand-900"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M15 12H3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M9 8l-4 4 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M13 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t("common.signOut")}
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}