"use client";

import { useEffect, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  History,
  RefreshCw,
  ShieldCheck,
  Wallet,
  Zap,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useLanguage } from "../components/LanguageProvider";

type Asset = {
  id: string;
  symbol: string;
  name: string;
  price: number;
};

type Trade = {
  id: number;
  coin_id: string;
  symbol: string;
  side: "buy" | "sell";
  quantity: string;
  entry_price: string;
  exit_price: string | null;
  profit_loss: string | null;
  status: "open" | "closed";
  opened_at: string;
  closed_at: string | null;
};

const initialAssets: Asset[] = [
  { id: "bitcoin", symbol: "BTC", name: "Bitcoin", price: 0 },
  { id: "ethereum", symbol: "ETH", name: "Ethereum", price: 0 },
  { id: "solana", symbol: "SOL", name: "Solana", price: 0 },
  { id: "binancecoin", symbol: "BNB", name: "BNB", price: 0 },
  { id: "ripple", symbol: "XRP", name: "XRP", price: 0 },
];

export default function TradePage() {
  const { language, direction, t } = useLanguage();
  const locale = language === "fa" ? "fa-IR" : "en-US";

  const [assets, setAssets] = useState(initialAssets);
  const [selectedAsset, setSelectedAsset] = useState("bitcoin");
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [quantity, setQuantity] = useState("0.01");
  const [balance, setBalance] = useState("0");
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [closingId, setClosingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selected = assets.find((asset) => asset.id === selectedAsset) ?? assets[0];
  const quantityNumber = Number(quantity);
  const estimatedTotal =
    selected && Number.isFinite(quantityNumber)
      ? selected.price * quantityNumber
      : 0;

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      // Load market prices independently of auth so prices still appear when
      // the user is not signed in, and only demo-trading data needs login.
      const [dashboardSettled, marketSettled] = await Promise.allSettled([
        apiRequest("/trading/"),
        apiRequest("/market/coins/"),
      ]);

      if (marketSettled.status === "fulfilled") {
        const marketCoins =
          (marketSettled.value.data as Array<Record<string, unknown>>) || [];

        // Load ALL market assets (not a hardcoded 5). Backend /trading/create/
        // accepts any CoinGecko coin_id; only quantity/symbol length limits apply.
        const loaded: Asset[] = marketCoins
          .filter(
            (item) =>
              typeof item.id === "string" &&
              typeof item.symbol === "string" &&
              typeof item.name === "string",
          )
          .map((item) => ({
            id: String(item.id),
            symbol: String(item.symbol).toUpperCase(),
            name: String(item.name),
            price: Number(item.current_price || 0),
          }))
          .slice(0, 200);

        if (loaded.length) {
          setAssets(loaded);
          setSelectedAsset((current) =>
            loaded.some((asset) => asset.id === current)
              ? current
              : loaded[0].id,
          );
        }
      }

      if (dashboardSettled.status === "fulfilled") {
        const dashboard = dashboardSettled.value;
        setBalance(String(dashboard.balance ?? "0"));
        setTrades((dashboard.trades as Trade[]) || []);
      } else {
        setError(t("tradingRequiresLogin"));
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t("couldNotLoadTrading")
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
    const interval = window.setInterval(() => void loadDashboard(), 60000);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submitTrade() {
    if (!Number.isFinite(quantityNumber) || quantityNumber <= 0) {
      setError(t("enterValidQuantity"));
      return;
    }

    if (!selected || selected.price <= 0) {
      setError(t("priceUnavailable"));
      return;
    }

    setSubmitting(true);
    setError("");
    setNotice("");

    try {
      await apiRequest("/trading/create/", {
        method: "POST",
        body: JSON.stringify({
          coin_id: selected.id,
          symbol: selected.symbol,
          side,
          quantity: quantityNumber,
        }),
      });

      setNotice(`${t(side === "buy" ? "buy" : "sell")} ${t("orderOpened")}`);
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t("couldNotPlaceOrder")
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function closeTrade(tradeId: number) {
    setClosingId(tradeId);
    setError("");
    setNotice("");

    try {
      await apiRequest(`/trading/close/${tradeId}/`, {
        method: "POST",
        body: JSON.stringify({}),
      });

      setNotice(t("tradeClosed"));
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t("couldNotCloseTrade")
      );
    } finally {
      setClosingId(null);
    }
  }

  return (
    <main dir={direction} className="page-content space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Zap size={19} className="text-cyan-300" />
            <h1 className="text-2xl font-bold text-white">{t("demoTradingTitle")}</h1>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {t("demoTradingDescription")}
          </p>
        </div>

        <button
          onClick={() => void loadDashboard()}
          className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs text-slate-300 transition hover:text-cyan-200"
        >
          <RefreshCw size={14} /> {t("refresh")}
        </button>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.08] bg-[#101c2d]/75 p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs">{t("demoBalance")}</span>
            <Wallet size={17} className="text-emerald-300" />
          </div>
          <p className="mt-3 text-2xl font-bold text-white">
            ${Number(balance).toLocaleString(locale, { maximumFractionDigits: 2 })}
          </p>
          <p className="mt-1 text-[10px] text-slate-500">USDT</p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#101c2d]/75 p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs">{t("openTrades")}</span>
            <Clock3 size={17} className="text-cyan-300" />
          </div>
          <p className="mt-3 text-2xl font-bold text-white">
            {trades.filter((trade) => trade.status === "open").length}
          </p>
          <p className="mt-1 text-[10px] text-slate-500">{t("activePositions")}</p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#101c2d]/75 p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs">{t("totalTrades")}</span>
            <History size={17} className="text-purple-300" />
          </div>
          <p className="mt-3 text-2xl font-bold text-white">{trades.length}</p>
          <p className="mt-1 text-[10px] text-slate-500">{t("savedInAccount")}</p>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-rose-300/15 bg-rose-300/[0.06] p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.06] p-4 text-xs text-emerald-200">
          <CheckCircle2 size={15} /> {notice}
        </div>
      )}

      <section className="grid gap-5 lg:grid-cols-[1fr_.85fr]">
        <div className="rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 p-5 backdrop-blur-xl md:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white">{t("placeAnOrder")}</h2>
            <span className="rounded-lg border border-emerald-300/10 bg-emerald-300/[0.05] px-2 py-1 text-[9px] text-emerald-200">
              {t("simulated")}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <button
              onClick={() => setSide("buy")}
              className={`flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold transition ${
                side === "buy"
                  ? "bg-emerald-400 text-slate-950"
                  : "border border-white/10 text-slate-400"
              }`}
            >
              <ArrowDownRight size={15} /> {t("buy")}
            </button>
            <button
              onClick={() => setSide("sell")}
              className={`flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold transition ${
                side === "sell"
                  ? "bg-rose-400 text-slate-950"
                  : "border border-white/10 text-slate-400"
              }`}
            >
              <ArrowUpRight size={15} /> {t("sell")}
            </button>
          </div>

          <label className="mt-5 block text-xs text-slate-400">{t("selectAsset")}</label>
          <select
            value={selectedAsset}
            onChange={(event) => setSelectedAsset(event.target.value)}
            className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-[#142238] px-4 text-sm text-white outline-none focus:border-cyan-300/30"
          >
            {assets.map((asset) => (
              <option key={asset.id} value={asset.id}>
                {asset.name} ({asset.symbol})
              </option>
            ))}
          </select>

          <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
            <p className="text-[10px] text-slate-500">{t("currentMarketPrice")}</p>
            <p className="mt-2 text-xl font-bold text-white">
              {selected.price > 0
                ? `$${selected.price.toLocaleString(locale, { maximumFractionDigits: 8 })}`
                : t("unavailable")}
            </p>
          </div>

          <label className="mt-5 block text-xs text-slate-400">
            {t("quantity")} ({selected.symbol})
          </label>
          <input
            type="number"
            min="0"
            step="any"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 text-sm text-white outline-none focus:border-cyan-300/30"
          />

          <div className="mt-4 flex items-center justify-between rounded-xl bg-white/[0.035] p-4">
            <span className="text-xs text-slate-400">{t("estimatedOrderValue")}</span>
            <span className="text-sm font-bold text-white">
              ${estimatedTotal.toLocaleString(locale, { maximumFractionDigits: 2 })}
            </span>
          </div>

          <button
            onClick={() => void submitTrade()}
            disabled={submitting || loading || selected.price <= 0}
            className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 ${
              side === "buy"
                ? "bg-gradient-to-r from-emerald-400 to-cyan-400"
                : "bg-gradient-to-r from-rose-400 to-orange-300"
            }`}
          >
            {submitting ? t("processing") : `${t(side === "buy" ? "buy" : "sell")} ${selected.symbol}`}
          </button>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 p-5 backdrop-blur-xl">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-emerald-300" />
              <h2 className="font-semibold text-white">{t("demoTradingRules")}</h2>
            </div>
            <ul className="mt-4 space-y-3 text-xs leading-6 text-slate-400">
              <li>• {t("ruleOrdersUsePrices")}</li>
              <li>• {t("ruleNoRealTrade")}</li>
              <li>• {t("ruleTradesStored")}</li>
              <li>• {t("rulePricesChange")}</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-purple-300/10 bg-purple-300/[0.04] p-5">
            <p className="text-xs font-semibold text-purple-200">{t("tradingReminder")}</p>
            <p className="mt-2 text-xs leading-6 text-slate-400">
              {t("tradingReminderText")}
            </p>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-white/[0.07] p-5">
          <div>
            <h2 className="font-semibold text-white">{t("tradeHistory")}</h2>
            <p className="mt-1 text-xs text-slate-500">{t("savedDemoPositions")}</p>
          </div>
          <History size={18} className="text-slate-500" />
        </div>

        {loading ? (
          <p className="p-8 text-center text-xs text-slate-500">{t("loadingTrades")}</p>
        ) : trades.length === 0 ? (
          <p className="p-8 text-center text-xs text-slate-500">
            {t("noDemoTrades")}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="border-b border-white/[0.06] text-[10px] text-slate-500">
                  <th className="p-4 font-medium">{t("asset")}</th>
                  <th className="p-4 font-medium">{t("side")}</th>
                  <th className="p-4 font-medium">{t("quantity")}</th>
                  <th className="p-4 font-medium">{t("entryPrice")}</th>
                  <th className="p-4 font-medium">{t("status")}</th>
                  <th className="p-4 text-right font-medium">{t("action")}</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((trade) => (
                  <tr key={trade.id} className="border-b border-white/[0.04] text-xs">
                    <td className="p-4 font-semibold text-white">{trade.symbol}</td>
                    <td className={`p-4 font-semibold ${trade.side === "buy" ? "text-emerald-300" : "text-rose-300"}`}>
                      {t(trade.side === "buy" ? "buy" : "sell")}
                    </td>
                    <td className="p-4 text-slate-300">{trade.quantity}</td>
                    <td className="p-4 text-slate-300">
                      ${Number(trade.entry_price).toLocaleString(locale)}
                    </td>
                    <td className="p-4">
                      <span className={`rounded-md px-2 py-1 text-[9px] ${
                        trade.status === "open"
                          ? "bg-cyan-300/10 text-cyan-200"
                          : "bg-slate-500/10 text-slate-400"
                      }`}>
                        {t(trade.status === "open" ? "openStatus" : "closedStatus")}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {trade.status === "open" ? (
                        <button
                          onClick={() => void closeTrade(trade.id)}
                          disabled={closingId === trade.id}
                          className="rounded-lg border border-rose-300/15 px-3 py-2 text-[10px] text-rose-300 transition hover:bg-rose-300/[0.06] disabled:opacity-50"
                        >
                          {closingId === trade.id ? t("closing") : t("closeTrade")}
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-500">
                          {trade.profit_loss !== null
                            ? `P/L: $${Number(trade.profit_loss).toFixed(2)}`
                            : t("closed")}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
