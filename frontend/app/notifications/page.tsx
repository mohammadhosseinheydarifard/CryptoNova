"use client";

import { useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Clock3,
  Info,
  ShieldAlert,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useLanguage } from "../components/LanguageProvider";

type Notice = {
  id: number;
  title: string;
  titleFa: string;
  description: string;
  descriptionFa: string;
  time: string;
  timeFa: string;
  type: "market" | "account" | "wallet" | "system";
  read: boolean;
};

const initialNotices: Notice[] = [
  {
    id: 1,
    title: "Welcome to CryptoNova",
    titleFa: "به کریپتونوا خوش آمدید",
    description: "Your demo trading environment is ready to explore.",
    descriptionFa: "محیط معاملات آزمایشی شما آماده کاوش است.",
    time: "Just now",
    timeFa: "همین حالا",
    type: "system",
    read: false,
  },
  {
    id: 2,
    title: "Bitcoin market update",
    titleFa: "به‌روزرسانی بازار بیت‌کوین",
    description: "Your BTC watchlist asset has a new sample market update.",
    descriptionFa: "ارز BTC در فهرست پیگیری شما یک به‌روزرسانی نمونه جدید بازار دارد.",
    time: "15 minutes ago",
    timeFa: "۱۵ دقیقه پیش",
    type: "market",
    read: false,
  },
  {
    id: 3,
    title: "Wallet initialized",
    titleFa: "کیف پول راه‌اندازی شد",
    description: "Your simulated wallet has been initialized.",
    descriptionFa: "کیف پول شبیه‌سازی‌شده شما راه‌اندازی شد.",
    time: "1 hour ago",
    timeFa: "۱ ساعت پیش",
    type: "wallet",
    read: true,
  },
  {
    id: 4,
    title: "Security reminder",
    titleFa: "یادآوری امنیتی",
    description: "Never share your password or verification codes.",
    descriptionFa: "هرگز رمز عبور یا کدهای تأیید خود را به اشتراک نگذارید.",
    time: "Yesterday",
    timeFa: "دیروز",
    type: "account",
    read: true,
  },
];

const filters = [
  { value: "All", key: "filterAll" },
  { value: "Unread", key: "unread" },
  { value: "Market", key: "filterMarket" },
  { value: "Account", key: "filterAccount" },
  { value: "Wallet", key: "filterWallet" },
];

export default function NotificationsPage() {
  const { language, direction, t } = useLanguage();
  const fa = language === "fa";
  const [notices, setNotices] = useState(initialNotices);
  const [filter, setFilter] = useState("All");

  const unreadCount = notices.filter((notice) => !notice.read).length;

  const filtered = notices.filter((notice) => {
    if (filter === "Unread") return !notice.read;
    if (filter === "All") return true;
    return notice.type === filter.toLowerCase();
  });

  function markRead(id: number) {
    setNotices((current) =>
      current.map((notice) =>
        notice.id === id ? { ...notice, read: true } : notice
      )
    );
  }

  function markAllRead() {
    setNotices((current) => current.map((notice) => ({ ...notice, read: true })));
  }

  function iconFor(type: Notice["type"]) {
    switch (type) {
      case "market":
        return <TrendingUp size={18} />;
      case "account":
        return <ShieldAlert size={18} />;
      case "wallet":
        return <Wallet size={18} />;
      default:
        return <Info size={18} />;
    }
  }

  return (
    <main dir={direction} className="page-content space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="text-cyan-300" size={20} />
            <h1 className="text-2xl font-bold text-white">{t("notificationsTitle")}</h1>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {t("notificationsDescription")}
          </p>
        </div>

        <button
          onClick={markAllRead}
          disabled={unreadCount === 0}
          className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-semibold text-slate-300 transition hover:border-cyan-300/20 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <CheckCheck size={15} /> {t("markAllRead")}
        </button>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.08] bg-[#101c2d]/75 p-5">
          <p className="text-xs text-slate-500">{t("totalNotifications")}</p>
          <p className="mt-3 text-2xl font-bold text-white">{notices.length}</p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#101c2d]/75 p-5">
          <p className="text-xs text-slate-500">{t("unread")}</p>
          <p className="mt-3 text-2xl font-bold text-cyan-300">{unreadCount}</p>
        </div>
        <div className="col-span-2 rounded-2xl border border-white/[0.08] bg-[#101c2d]/75 p-5 md:col-span-1">
          <p className="text-xs text-slate-500">{t("read")}</p>
          <p className="mt-3 text-2xl font-bold text-emerald-300">
            {notices.length - unreadCount}
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 backdrop-blur-xl">
        <div className="flex gap-2 overflow-x-auto border-b border-white/[0.07] p-4">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`whitespace-nowrap rounded-lg px-4 py-2.5 text-[10px] font-semibold transition ${
                filter === item.value
                  ? "bg-cyan-300/10 text-cyan-200"
                  : "text-slate-500 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              {t(item.key)}
            </button>
          ))}
        </div>

        <div className="divide-y divide-white/[0.06]">
          {filtered.map((notice) => (
            <article
              key={notice.id}
              className={`flex gap-4 p-5 transition ${
                notice.read ? "opacity-65" : "bg-cyan-300/[0.025]"
              }`}
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  notice.type === "market"
                    ? "bg-cyan-300/10 text-cyan-300"
                    : notice.type === "wallet"
                    ? "bg-emerald-300/10 text-emerald-300"
                    : notice.type === "account"
                    ? "bg-amber-300/10 text-amber-300"
                    : "bg-purple-300/10 text-purple-300"
                }`}
              >
                {iconFor(notice.type)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold text-white">{fa ? notice.titleFa : notice.title}</h2>
                  {!notice.read && (
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
                  )}
                </div>
                <p className="mt-2 text-xs leading-6 text-slate-400">
                  {fa ? notice.descriptionFa : notice.description}
                </p>
                <p className="mt-3 flex items-center gap-1 text-[10px] text-slate-600">
                  <Clock3 size={11} /> {fa ? notice.timeFa : notice.time}
                </p>
              </div>

              {!notice.read && (
                <button
                  onClick={() => markRead(notice.id)}
                  className="flex h-9 shrink-0 items-center gap-1.5 self-center rounded-lg border border-white/10 px-3 text-[10px] text-slate-400 transition hover:border-emerald-300/20 hover:text-emerald-300"
                >
                  <Check size={13} /> {t("readAction")}
                </button>
              )}
            </article>
          ))}

          {filtered.length === 0 && (
            <div className="p-12 text-center">
              <Bell className="mx-auto text-slate-600" size={28} />
              <p className="mt-4 text-sm text-slate-400">{t("noNotifications")}</p>
            </div>
          )}
        </div>
      </section>

      <p className="text-center text-[10px] text-slate-600">
        {t("notificationsTempState")}
      </p>
    </main>
  );
}
