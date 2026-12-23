
"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  RefreshCw,
  Search,
  Star,
  TrendingUp,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useLanguage } from "../components/LanguageProvider";

type Coin = {
  id: string;
  name: string;
  symbol: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  price_change_percentage_24h: number;
};

type Filter = "all" | "gainers" | "losers" | "favorites";

function money(value: number, language: "en" | "fa") {
  return new Intl.NumberFormat(language === "fa" ? "fa-IR" : "en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value < 1 ? 6 : 2,
  }).format(value || 0);
}

function compactMoney(value: number, language: "en" | "fa") {
  return new Intl.NumberFormat(language === "fa" ? "fa-IR" : "en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value || 0);
}

export default function MarketPage() {
  const { language, direction, t } = useLanguage();
  const [coins, setCoins] = useState<Coin[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const loadCoins = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest<unknown>("/market/coins/");
      if (!Array.isArray(result.data)) {
        throw new Error("The market API response does not contain a coin list.");
      }

      const items = result.data.filter((item): item is Coin => {
        if (!item || typeof item !== "object") return false;
        const coin = item as Partial<Coin>;
        return (
          typeof coin.id === "string" &&
          typeof coin.name === "string" &&
          typeof coin.symbol === "string"
        );
      });

      setCoins(items);
      setLastUpdated(
        new Date().toLocaleTimeString(language === "fa" ? "fa-IR" : "en-US"),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load market data.",
      );
    } finally {
      setLoading(false);
    }
  }, [language]);

  useEffect(() => {
    void loadCoins();
    const interval = window.setInterval(() => void loadCoins(), 60000);
    return () => window.clearInterval(interval);
  }, [loadCoins]);

  const filteredCoins = useMemo(() => {
    return coins.filter((coin) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        coin.name.toLowerCase().includes(query) ||
        coin.symbol.toLowerCase().includes(query) ||
        coin.id.toLowerCase().includes(query);

      const change = coin.price_change_percentage_24h || 0;

      const matchesFilter =
        filter === "all" ||
        (filter === "gainers" && change > 0) ||
        (filter === "losers" && change < 0) ||
        (filter === "favorites" && favorites.includes(coin.id));

      return matchesSearch && matchesFilter;
    });
  }, [coins, search, filter, favorites]);

  function toggleFavorite(id: string) {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  const gainers = coins.filter(
    (coin) => Number(coin.price_change_percentage_24h || 0) > 0,
  ).length;
  const losers = coins.filter(
    (coin) => Number(coin.price_change_percentage_24h || 0) < 0,
  ).length;

  return (
    <main dir={direction} className="page-content space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp size={19} className="text-cyan-300" />
            <h1 className="text-2xl font-bold text-white">{t("cryptoMarket")}</h1>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {t("marketDescription")}
          </p>
        </div>

        <button
          onClick={() => void loadCoins()}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs text-slate-300 transition hover:border-cyan-300/20 hover:text-cyan-200 disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          {t("refresh")}
        </button>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label={t("trackedAssets")} value={String(coins.length)} />
        <StatCard label={t("marketGainers")} value={String(gainers)} />
        <StatCard label={t("marketLosers")} value={String(losers)} />
        <StatCard label={t("watchlist")} value={String(favorites.length)} />
      </section>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-300/15 bg-rose-300/[0.06] p-4 text-xs text-rose-200">
          <span>{error}</span>
          <button onClick={() => void loadCoins()} className="underline">
            {t("tryAgain")}
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 backdrop-blur-xl">
        <div className="flex flex-col gap-4 border-b border-white/[0.07] p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-semibold text-white">{t("marketOverview")}</h2>
            <p className="mt-1 text-[10px] text-slate-500">
              {lastUpdated ? `${t("lastUpdated")} ${lastUpdated}` : t("waitingMarket")}
            </p>
          </div>

          <div className="relative w-full md:max-w-xs">
            <Search
              size={15}
              className={`absolute ${direction === "rtl" ? "right-3" : "left-3"} top-1/2 -translate-y-1/2 text-slate-500`}
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("searchNameSymbol")}
              className={`h-10 w-full rounded-xl border border-white/10 bg-white/[0.035] ${direction === "rtl" ? "pr-9 pl-3" : "pl-9 pr-3"} text-xs text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/30`}
            />
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto border-b border-white/[0.06] px-5 py-3">
          {[
            ["all", t("allAssets")],
            ["gainers", t("gainers")],
            ["losers", t("losers")],
            ["favorites", t("watchlist")],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key as Filter)}
              className={`whitespace-nowrap rounded-lg px-4 py-2.5 text-[10px] font-semibold transition ${
                filter === key
                  ? "bg-cyan-300/10 text-cyan-200"
                  : "text-slate-500 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-start">
            <thead>
              <tr className="border-b border-white/[0.06] text-[10px] text-slate-500">
                <th className="p-4 font-medium">#</th>
                <th className="p-4 font-medium">{t("asset")}</th>
                <th className="p-4 text-end font-medium">{t("price")}</th>
                <th className="p-4 text-end font-medium">{t("change24h")}</th>
                <th className="p-4 text-end font-medium">{t("marketCap")}</th>
                <th className="p-4 text-end font-medium">{t("volume24")}</th>
                <th className="p-4 text-end font-medium">{t("watchlist")}</th>
              </tr>
            </thead>

            <tbody>
              {filteredCoins.map((coin) => {
                const change = coin.price_change_percentage_24h || 0;
                const positive = change >= 0;
                const favorite = favorites.includes(coin.id);

                return (
                  <tr
                    key={coin.id}
                    className="border-b border-white/[0.04] transition hover:bg-white/[0.025]"
                  >
                    <td className="p-4 text-xs text-slate-500">
                      {coin.market_cap_rank || "—"}
                    </td>

                    <td className="p-4">
                      <Link
                        href={`/market/${coin.id}`}
                        className="flex items-center gap-3"
                      >
                        <Image
                          src={coin.image}
                          alt={`${coin.name} logo`}
                          width={32}
                          height={32}
                          className="h-8 w-8 rounded-full"
                        />
                        <span>
                          <span className="block text-xs font-semibold text-white transition hover:text-cyan-200">
                            {coin.name}
                          </span>
                          <span className="mt-1 block text-[10px] uppercase text-slate-500">
                            {coin.symbol}
                          </span>
                        </span>
                      </Link>
                    </td>

                    <td className="p-4 text-end text-xs font-semibold text-white">
                      {money(coin.current_price, language)}
                    </td>

                    <td className={`p-4 text-end text-xs font-semibold ${positive ? "text-emerald-300" : "text-rose-300"}`}>
                      <span className="inline-flex items-center justify-end gap-1">
                        {positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                        {positive ? "+" : ""}
                        {change.toFixed(2)}%
                      </span>
                    </td>

                    <td className="p-4 text-end text-xs text-slate-300">
                      {compactMoney(coin.market_cap, language)}
                    </td>

                    <td className="p-4 text-end text-xs text-slate-300">
                      {compactMoney(coin.total_volume, language)}
                    </td>

                    <td className="p-4 text-end">
                      <button
                        onClick={() => toggleFavorite(coin.id)}
                        aria-label={favorite ? t("removeWatchlist") : t("addWatchlist")}
                        className={`rounded-lg p-2 transition ${
                          favorite
                            ? "text-amber-300"
                            : "text-slate-600 hover:text-amber-300"
                        }`}
                      >
                        <Star size={16} fill={favorite ? "currentColor" : "none"} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {loading && coins.length === 0 && (
            <p className="p-10 text-center text-xs text-slate-500">
              {t("loadingMarket")}
            </p>
          )}

          {!loading && !error && filteredCoins.length === 0 && (
            <p className="p-10 text-center text-xs text-slate-500">
              {t("noAssetsMatch")}
            </p>
          )}
        </div>
      </section>

      <p className="text-center text-[10px] text-slate-600">
        {t("marketSource")}
      </p>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#101c2d]/75 p-5 backdrop-blur-xl">
      <p className="text-[10px] text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}
