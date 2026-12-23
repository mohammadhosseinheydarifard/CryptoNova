"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  ChartNoAxesCombined,
  ChevronRight,
  CircleUserRound,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import AssistantWidget from "./AssistantWidget";

const navigation = [
  { key: "dashboard", href: "/", icon: LayoutDashboard },
  { key: "market", href: "/market", icon: ChartNoAxesCombined },
  { key: "analysis", href: "/analysis", icon: Activity },
  { key: "demoTrading", href: "/trade", icon: Zap },
  { key: "wallet", href: "/wallet", icon: Wallet },
  { key: "academy", href: "/learn", icon: GraduationCap },
  { key: "notifications", href: "/notifications", icon: Bell },
];

export default function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { language, direction, toggleLanguage, t } = useLanguage();
  const isRtl = direction === "rtl";
  const isAuthPage = pathname === "/login" || pathname === "/register";

  const currentPageKey =
    navigation.find((item) => item.href === pathname)?.key ??
    (pathname.startsWith("/market/") ? "market" : "account");

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  const languageButton = (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={language === "en" ? t("switchToPersian") : t("switchToEnglish")}
      className="inline-flex h-10 items-center gap-2 rounded-xl border border-cyan-300/15 bg-cyan-300/[0.06] px-3 text-[10px] font-semibold text-cyan-100 transition hover:border-cyan-300/30 hover:bg-cyan-300/[0.11]"
    >
      <span className="text-sm">{language === "en" ? "🇮🇷" : "🇬🇧"}</span>
      <span>{language === "en" ? "فارسی" : "English"}</span>
    </button>
  );

  if (isAuthPage) {
    return (
      <div dir={direction} className="min-h-screen">
        <header className="fixed inset-x-0 top-0 z-40 flex h-[72px] items-center justify-between border-b border-white/[0.07] bg-[#080f19]/75 px-4 backdrop-blur-2xl sm:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-200/20 bg-gradient-to-br from-cyan-300/15 to-purple-400/15 font-black text-cyan-200">
              C
            </div>
            <span className="text-sm font-bold tracking-wide text-white">
              Crypto<span className="text-cyan-300">Nova</span>
            </span>
          </Link>
          {languageButton}
        </header>
        <div className="min-h-screen pt-[72px]">{children}</div>
      </div>
    );
  }

  return (
    <div dir={direction} className="app-shell min-h-screen">
      {mobileOpen && (
        <button
          aria-label={t("closeNavigation")}
          onClick={closeMobileMenu}
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`sidebar z-50 flex flex-col border-white/[0.07] bg-[#0b1422]/95 backdrop-blur-2xl transition-transform duration-300 ${
          isRtl
            ? `border-l ${mobileOpen ? "translate-x-0" : "translate-x-full"} lg:translate-x-0`
            : `border-r ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`
        }`}
      >
        <div className="flex h-[78px] items-center justify-between border-b border-white/[0.07] px-6">
          <Link href="/" onClick={closeMobileMenu} className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-200/20 bg-gradient-to-br from-cyan-300/15 to-purple-400/15 text-lg font-black text-cyan-200 shadow-[0_0_25px_rgba(34,211,238,.08)]">
              C
            </div>
            <div>
              <p className="text-base font-bold tracking-wide text-white">
                Crypto<span className="text-cyan-300">Nova</span>
              </p>
              <p className="mt-0.5 text-[8px] uppercase tracking-[0.25em] text-slate-500">
                {t("digitalAssetPlatform")}
              </p>
            </div>
          </Link>
          <button
            onClick={closeMobileMenu}
            className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white lg:hidden"
            aria-label={t("closeMenu")}
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-4 pt-6">
          <p className="mb-3 px-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-600">
            {t("workspace")}
          </p>
          <nav className="space-y-1">
            {navigation.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(`${item.href}/`));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenu}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-medium transition ${
                    active
                      ? "border border-cyan-300/10 bg-gradient-to-r from-cyan-300/[0.12] to-purple-400/[0.05] text-cyan-200 shadow-[inset_2px_0_0_rgba(34,211,238,.7)]"
                      : "border border-transparent text-slate-500 hover:bg-white/[0.035] hover:text-slate-200"
                  }`}
                >
                  <Icon size={17} />
                  <span className="flex-1">{t(item.key)}</span>
                  {active && (
                    <ChevronRight
                      size={14}
                      className={`text-cyan-300/70 ${isRtl ? "rotate-180" : ""}`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto space-y-4 p-4">
          <div className="relative overflow-hidden rounded-2xl border border-cyan-300/10 bg-gradient-to-br from-cyan-300/[0.08] to-purple-400/[0.07] p-4">
            <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-cyan-300/10 blur-2xl" />
            <div className="relative flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-300" />
              <span className="text-[10px] font-semibold text-emerald-200">
                {t("demoEnvironment")}
              </span>
            </div>
            <p className="relative mt-2 text-[10px] leading-5 text-slate-500">
              {t("demoDescription")}
            </p>
            <Link
              href="/trade"
              onClick={closeMobileMenu}
              className="relative mt-3 inline-flex items-center gap-1 text-[10px] font-semibold text-cyan-200 hover:text-cyan-100"
            >
              {t("startPracticing")} <ChevronRight size={12} />
            </Link>
          </div>

          <Link
            href="/account"
            onClick={closeMobileMenu}
            className={`flex items-center gap-3 rounded-xl border p-3 transition ${
              pathname === "/account"
                ? "border-cyan-300/15 bg-cyan-300/[0.06]"
                : "border-white/[0.06] hover:bg-white/[0.035]"
            }`}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300/15 to-purple-400/15 text-cyan-200">
              <CircleUserRound size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{t("myAccount")}</p>
              <p className="mt-1 text-[9px] text-slate-500">{t("profilePreferences")}</p>
            </div>
            <Settings size={14} className="text-slate-500" />
          </Link>
        </div>
      </aside>

      <div className="main-area min-h-screen">
        <header className="topbar sticky top-0 z-30 flex h-[78px] items-center justify-between border-b border-white/[0.07] bg-[#080f19]/80 px-4 backdrop-blur-2xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-white/10 p-2.5 text-slate-300 transition hover:border-cyan-300/20 hover:text-cyan-200 lg:hidden"
              aria-label={t("openNavigation")}
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{t(currentPageKey)}</p>
              <p className="mt-1 hidden text-[9px] text-slate-500 sm:block">{t("exploreEcosystem")}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/market"
              className="hidden h-10 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 text-[10px] text-slate-400 transition hover:border-cyan-300/20 hover:text-cyan-200 sm:flex"
            >
              <Search size={14} /> {t("exploreMarket")}
            </Link>
            <Link
              href="/notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] text-slate-400 transition hover:border-cyan-300/20 hover:text-cyan-200"
              aria-label={t("notifications")}
            >
              <Bell size={17} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-cyan-300" />
            </Link>
            <Link
              href="/account"
              className="flex h-10 items-center gap-2 rounded-xl border border-white/[0.08] px-3 text-slate-300 transition hover:border-cyan-300/20 hover:text-cyan-200"
            >
              <CircleUserRound size={17} />
              <span className="hidden text-[10px] sm:block">{t("account")}</span>
            </Link>
            <Link
              href="/login"
              className="hidden h-10 items-center gap-2 rounded-xl bg-white/[0.06] px-3 text-[10px] text-slate-300 transition hover:bg-white/[0.1] md:flex"
            >
              <LogIn size={14} /> {t("signIn")}
            </Link>
            {languageButton}
          </div>
        </header>

        <div className="min-h-[calc(100vh-78px)]">{children}</div>
        <footer className="border-t border-white/[0.06] px-5 py-5 text-center text-[9px] text-slate-600">
          © {new Date().getFullYear()} CryptoNova · {t("footer")}
        </footer>
      </div>
      <AssistantWidget />
    </div>
  );
}
