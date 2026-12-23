"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, TrendingUp, Trophy } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useLanguage } from "../components/LanguageProvider";

type Coin = { id: string; name: string; symbol: string; current_price?: number };
type Prediction = {
  id: number;
  symbol: string;
  direction: "up" | "down";
  entry_price: string;
  exit_price: string | null;
  horizon_minutes: number;
  reward: string;
  status: string;
  resolves_at: string;
  resolvable: boolean;
};

export default function AnalysisPage() {
  const { language, direction, t } = useLanguage();
  const fa = language === "fa";
  const [coins, setCoins] = useState<Coin[]>([]);
  const [coinId, setCoinId] = useState("bitcoin");
  const [predDirection, setPredDirection] = useState<"up" | "down">("up");
  const [horizon, setHorizon] = useState(60);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selectedCoin = coins.find((c) => c.id === coinId) ?? coins[0];

  const loadPredictions = useCallback(async () => {
    try {
      const result = await apiRequest("/trading/predictions/");
      setPredictions((result.predictions as Prediction[]) || []);
    } catch {
      setPredictions([]);
    }
  }, []);

  const loadCoins = useCallback(async () => {
    try {
      const result = await apiRequest("/market/coins/");
      const items = (result.data as Coin[]) || [];
      setCoins(items.filter((c) => typeof c.id === "string"));
    } catch {
      setCoins([]);
    }
  }, []);

  useEffect(() => {
    void loadCoins();
    void loadPredictions();
    const interval = window.setInterval(() => void loadCoins(), 60000);
    return () => window.clearInterval(interval);
  }, [loadCoins, loadPredictions]);

  async function submitPrediction() {
    if (!selectedCoin) return;
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      await apiRequest("/trading/predictions/create/", {
        method: "POST",
        body: JSON.stringify({
          coin_id: selectedCoin.id,
          symbol: selectedCoin.symbol,
          direction: predDirection,
          horizon_minutes: horizon,
        }),
      });
      setMessage(fa ? "پیش‌بینی ثبت شد. بعد از زمان مشخص، Settle را بزنید." : "Prediction saved. After the horizon, click Settle.");
      await loadPredictions();
    } catch (err) {
      setError(err instanceof Error ? err.message : fa ? "ثبت پیش‌بینی ممکن نشد." : "Could not create prediction.");
    } finally {
      setSubmitting(false);
    }
  }

  async function settlePrediction(id: number) {
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      const result = await apiRequest(`/trading/predictions/settle/${id}/`, { method: "POST", body: JSON.stringify({}) });
      if (result.settled && result.won) {
        setMessage(fa ? `درست حدس زدید! +$${result.reward} USDT مجازی.` : `Correct guess! +$${result.reward} virtual USDT.`);
      } else if (result.settled) {
        setMessage(fa ? "حدس نادرست بود." : "Wrong guess.");
      } else {
        setMessage(fa ? "هنوز زمان پیش‌بینی کامل نشده." : "Not resolvable yet.");
      }
      await loadPredictions();
    } catch (err) {
      setError(err instanceof Error ? err.message : fa ? "تسویه ممکن نشد." : "Could not settle.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main dir={direction} className="page-content space-y-6">
      <section className="rounded-[26px] border border-white/10 bg-[#101d31]/75 p-6 backdrop-blur-2xl">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-cyan-300">
          <Activity size={16} /> {fa ? "تحلیل تکنیکال" : "Technical Analysis"}
        </div>
        <h1 className="mt-4 text-3xl font-bold text-white">{fa ? "تحلیل هر ارز + پیش‌بینی" : "Any-coin analysis + prediction"}</h1>
        <p className="mt-3 text-sm leading-7 text-slate-400">
          {fa ? "ارز را انتخاب کنید. تحلیل واقعی OHLC در /market/[coinId]. سپس حدس بزنید ۱ ساعت بعد صعودی/نزولی؛ درست بودن +۱۰۰ USDT مجازی." : "Pick any coin. Real OHLC analysis at /market/[coinId]. Predict up/down in 1 hour; correct guess +$100 virtual USDT."}
        </p>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1fr_.9fr]">
        <div className="space-y-4 rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 p-5">
          <label className="block text-xs text-slate-400">{fa ? "انتخاب ارز" : "Select asset"}</label>
          <select value={coinId} onChange={(e) => setCoinId(e.target.value)} className="h-12 w-full rounded-xl border border-white/10 bg-[#0c1727] px-4 text-sm text-white outline-none">
            {coins.map((c) => <option key={c.id} value={c.id}>{c.symbol.toUpperCase()} · {c.name}</option>)}
          </select>

          <Link href={`/market/${encodeURIComponent(coinId)}`} className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 text-xs font-bold text-slate-950">
            {t("technicalAnalysis")} →
          </Link>

          <div className="rounded-xl border border-white/[0.07] p-4">
            <p className="text-xs font-semibold text-white">{fa ? "پیش‌بینی قیمت" : "Price prediction"}</p>
            <p className="mt-1 text-[10px] text-slate-500">{fa ? "حدس: ۱ ساعت بعد صعودی یا نزولی. درست = +۱۰۰ USDT مجازی." : "Guess up/down in 1 hour. Correct = +$100 virtual USDT."}</p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button onClick={() => setPredDirection("up")} className={`rounded-xl py-3 text-xs font-bold ${predDirection === "up" ? "bg-emerald-400 text-slate-950" : "border border-white/10 text-slate-400"}`}><TrendingUp size={14} className="inline" /> {fa ? "صعودی" : "Up"}</button>
              <button onClick={() => setPredDirection("down")} className={`rounded-xl py-3 text-xs font-bold ${predDirection === "down" ? "bg-rose-400 text-slate-950" : "border border-white/10 text-slate-400"}`}>{fa ? "نزولی" : "Down"}</button>
            </div>

            <label className="mt-4 block text-xs text-slate-400">{fa ? "زمان (دقیقه)" : "Horizon (minutes)"}</label>
            <input type="number" min={1} max={10080} value={horizon} onChange={(e) => setHorizon(Number(e.target.value) || 60)} className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 text-sm text-white outline-none" />

            <button onClick={() => void submitPrediction()} disabled={submitting || !selectedCoin} className="mt-4 h-11 w-full rounded-xl bg-cyan-300/10 text-xs font-bold text-cyan-200 disabled:opacity-50">
              {fa ? "ثبت پیش‌بینی" : "Place prediction"}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 p-5">
          <h2 className="flex items-center gap-2 font-semibold text-white"><Trophy size={17} className="text-amber-300" /> {fa ? "پیش‌بینی‌های من" : "My predictions"}</h2>
          {message && <p className="mt-3 text-xs text-emerald-300">{message}</p>}
          {error && <p className="mt-3 text-xs text-rose-300">{error}</p>}
          <p className="mt-2 text-[10px] text-slate-500">{fa ? "نیاز به ورود. پاداش USDT مجازی است؛ واقعی نیست." : "Requires sign-in. Virtual USDT reward; not real money."}</p>

          <div className="mt-4 space-y-3">
            {predictions.length === 0 ? (
              <p className="text-xs text-slate-500">{fa ? "هنوز پیش‌بینی نیست." : "No predictions yet."}</p>
            ) : predictions.map((p) => (
              <div key={p.id} className="rounded-xl border border-white/[0.06] p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white">{p.symbol} {p.direction}</span>
                  <span className="text-slate-500">{p.status}</span>
                </div>
                <p className="mt-1 text-[10px] text-slate-500">{p.entry_price} → {p.exit_price ?? "—"} · {p.horizon_minutes}m · +${p.reward}</p>
                {p.status === "pending" && (
                  <button onClick={() => void settlePrediction(p.id)} disabled={submitting || !p.resolvable} className="mt-2 rounded-lg border border-emerald-300/20 px-3 py-1.5 text-[10px] text-emerald-300 disabled:opacity-50">
                    Settle {p.resolvable ? "" : `(${new Date(p.resolves_at).toLocaleTimeString()})`}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
