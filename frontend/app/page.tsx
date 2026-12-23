"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  GraduationCap,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Wallet,
  Zap,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useLanguage } from "./components/LanguageProvider";

type Coin = {
  id: string;
  name: string;
  symbol: string;
  image: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  market_cap_rank: number;
};

function money(value: number, language: "en" | "fa") {
  return new Intl.NumberFormat(language === "fa" ? "fa-IR" : "en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value < 1 ? 5 : 2,
  }).format(value || 0);
}

export default function HomePage() {
  const { language, t } = useLanguage();
  const [coins, setCoins] = useState<Coin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadMarket() {
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest<unknown>("/market/coins/");
      if (!Array.isArray(result.data)) {
        throw new Error(t("marketApiNoCoinList"));
      }
      setCoins(result.data as Coin[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("couldNotLoadMarket"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadMarket();
    const interval = window.setInterval(() => void loadMarket(), 60000);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const topCoins = coins.slice(0, 5);
  const gainers = [...coins]
    .filter((coin) => Number(coin.price_change_percentage_24h) > 0)
    .sort(
      (a, b) =>
        Number(b.price_change_percentage_24h) -
        Number(a.price_change_percentage_24h)
    )
    .slice(0, 3);

  return (
    <main className="page-content space-y-7">
      <section className="relative overflow-hidden rounded-[26px] border border-white/10 bg-gradient-to-br from-[#102c40] via-[#172440] to-[#282044] p-6 md:p-9">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-cyan-300/10 blur-[100px]" />
        <div className="pointer-events-none absolute bottom-0 right-1/3 h-52 w-52 rounded-full bg-purple-400/10 blur-[90px]" />

        <div className="relative grid gap-8 md:grid-cols-[1.4fr_.6fr] md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-300/[0.07] px-3 py-2 text-[10px] font-semibold tracking-wider text-cyan-200">
              <ShieldCheck size={13} /> {t("heroTag")}
            </div>

            <h1 className="mt-6 max-w-2xl text-3xl font-bold leading-tight text-white md:text-5xl">
              {t("heroTitleLine1")}
              <span className="block bg-gradient-to-r from-cyan-300 via-blue-300 to-purple-300 bg-clip-text text-transparent">
                {t("heroTitleLine2")}
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-400">
              {t("heroDescription")}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/market"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-3 text-xs font-bold text-slate-950 transition hover:brightness-110"
              >
                {t("exploreMarket")} <ArrowRight size={15} />
              </Link>
              <Link
                href="/learn"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/[0.08]"
              >
                <GraduationCap size={15} /> {t("startLearning")}
              </Link>
            </div>
          </div>

          <div className="relative mx-auto flex h-48 w-48 items-center justify-center md:h-56 md:w-56">
            <div className="absolute inset-0 rounded-full border border-cyan-300/20" />
            <div className="absolute inset-5 rounded-full border border-purple-300/20" />
            <div className="absolute inset-10 rounded-full bg-gradient-to-br from-cyan-300/15 to-purple-400/15 blur-xl" />
            <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-cyan-200/20 bg-white/[0.07] text-cyan-200 shadow-[0_0_55px_rgba(34,211,238,.16)]">
              <ChartNoAxesCombined size={45} />
            </div>
            <span className="absolute right-4 top-7 h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,.8)]" />
            <span className="absolute bottom-8 left-5 h-2 w-2 rounded-full bg-purple-300 shadow-[0_0_15px_rgba(192,132,252,.8)]" />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          label={t("trackedAssets")}
          value={loading ? "..." : String(coins.length)}
          icon={<ChartNoAxesCombined size={17} />}
          color="text-cyan-300"
        />
        <StatCard
          label={t("marketGainers")}
          value={loading ? "..." : String(coins.filter((coin) => coin.price_change_percentage_24h > 0).length)}
          icon={<TrendingUp size={17} />}
          color="text-emerald-300"
        />
        <StatCard
          label={t("learningPaths")}
          value="4"
          icon={<GraduationCap size={17} />}
          color="text-purple-300"
        />
        <StatCard
          label={t("tradingMode")}
          value={t("demo")}
          icon={<Zap size={17} />}
          color="text-amber-300"
        />
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]">
        <div className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/[0.07] p-5">
            <div>
              <h2 className="font-semibold text-white">{t("topMarketAssets")}</h2>
              <p className="mt-1 text-[10px] text-slate-500">
                {t("liveMarketInfo")}
              </p>
            </div>
            <button
              onClick={() => void loadMarket()}
              className="rounded-lg p-2 text-slate-500 transition hover:text-cyan-200"
              aria-label={t("refresh")}
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            </button>
          </div>

          {error && (
            <div className="p-5 text-xs text-rose-300">{error}</div>
          )}

          {loading && coins.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">
              {t("loadingMarket")}
            </p>
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {topCoins.map((coin) => {
                const change = Number(coin.price_change_percentage_24h || 0);
                const positive = change >= 0;

                return (
                  <Link
                    key={coin.id}
                    href={`/market/${coin.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 p-4 transition hover:bg-white/[0.025]"
                  >
                    <div className="flex items-center gap-3">
                      <Image
                        src={coin.image}
                        alt={`${coin.name} logo`}
                        width={36}
                        height={36}
                        className="h-9 w-9 rounded-full"
                      />
                      <div>
                        <p className="text-xs font-semibold text-white">{coin.name}</p>
                        <p className="mt-1 text-[10px] uppercase text-slate-500">{coin.symbol}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-xs font-semibold text-white">
                        {money(coin.current_price, language)}
                      </p>
                      <p className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${positive ? "text-emerald-300" : "text-rose-300"}`}>
                        {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                        {positive ? "+" : ""}{change.toFixed(2)}%
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          <Link
            href="/market"
            className="flex items-center justify-center gap-2 border-t border-white/[0.06] p-4 text-[10px] font-semibold text-cyan-200 transition hover:bg-white/[0.025]"
          >
            {t("viewAllAssets")} <ArrowRight size={13} />
          </Link>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-white">{t("marketGainers")}</h2>
              <TrendingUp size={17} className="text-emerald-300" />
            </div>

            <div className="mt-4 space-y-4">
              {gainers.length ? gainers.map((coin) => (
                <Link
                  href={`/market/${coin.id}`}
                  key={coin.id}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Image
                      src={coin.image}
                      alt={`${coin.name} logo`}
                      width={28}
                      height={28}
                      className="h-7 w-7 rounded-full"
                    />
                    <span className="truncate text-xs text-slate-300">{coin.symbol.toUpperCase()}</span>
                  </div>
                  <span className="text-xs font-semibold text-emerald-300">
                    +{Number(coin.price_change_percentage_24h).toFixed(2)}%
                  </span>
                </Link>
              )) : (
                <p className="text-xs text-slate-500">
                  {loading ? t("loading") : t("noGainers")}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-purple-300/10 bg-gradient-to-br from-purple-400/[0.08] to-cyan-300/[0.04] p-5">
            <div className="flex items-center gap-2">
              <GraduationCap size={18} className="text-purple-300" />
              <h2 className="font-semibold text-white">{t("cryptoNovaAcademy")}</h2>
            </div>
            <p className="mt-3 text-xs leading-6 text-slate-400">
              {t("academyDescription")}
            </p>
            <Link
              href="/learn"
              className="mt-4 inline-flex items-center gap-2 text-[10px] font-semibold text-purple-200 hover:text-purple-100"
            >
              {t("exploreLessons")} <ArrowRight size={13} />
            </Link>
          </div>

          <div className="rounded-2xl border border-emerald-300/10 bg-emerald-300/[0.035] p-5">
            <div className="flex items-center gap-2">
              <Wallet size={17} className="text-emerald-300" />
              <h2 className="font-semibold text-white">{t("practiceTrading")}</h2>
            </div>
            <p className="mt-3 text-xs leading-6 text-slate-400">
              {t("practiceTradingDescription")}
            </p>
            <Link
              href="/trade"
              className="mt-4 inline-flex items-center gap-2 text-[10px] font-semibold text-emerald-200 hover:text-emerald-100"
            >
              {t("openDemoTrading")} <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </section>

      <p className="text-center text-[10px] text-slate-600">
        {t("homeDisclaimer")}
      </p>
    </main>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#101c2d]/75 p-4 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] text-slate-500">{label}</p>
        <span className={color}>{icon}</span>
      </div>
      <p className="mt-3 text-xl font-bold text-white">{value}</p>
    </div>
  );
}
