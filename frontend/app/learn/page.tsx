"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, Gauge, RefreshCw, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useLanguage } from "../components/LanguageProvider";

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

function clamp(value: number, min = 0, max = 100) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function mean(values: number[]) {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
}

function std(values: number[]) {
  if (values.length < 2) return 0;
  const m = mean(values);
  return Math.sqrt(mean(values.map((v) => (v - m) ** 2)));
}

function scoreFromTrades(trades: Trade[], balance: number) {
  const total = trades.length;
  if (total === 0) {
    return {
      riskTolerance: null as number | null,
      analysisLevel: null as number | null,
      insufficient: true,
      total,
      closed: 0,
      winRate: 0,
      profitFactor: 0,
      avgStakePct: 0,
      shortRatio: 0,
      concentration: 0,
      diversification: 0,
      sampleSize: 0,
    };
  }

  const stakes = trades.map((t) => Math.abs(Number(t.quantity) || 0) * (Number(t.entry_price) || 0));
  const totalStake = stakes.reduce((a, b) => a + b, 0) || 1e-9;
  const eps = 1e-9;

  const stakePcts = trades.map((t, i) => {
    const denom = Math.max((balance || 0) + stakes[i], eps);
    return (stakes[i] / denom) * 100;
  });
  const avgStakePct = mean(stakePcts);

  const shortCount = trades.filter((t) => t.side === "sell").length;
  const shortRatio = (shortCount / total) * 100;

  const coinStake = new Map<string, number>();
  trades.forEach((t, i) => coinStake.set(t.coin_id, (coinStake.get(t.coin_id) || 0) + stakes[i]));
  const maxCoinShare = totalStake ? (Math.max(...coinStake.values()) / totalStake) * 100 : 0;
  const concentration = clamp(maxCoinShare);
  const diversification = clamp((coinStake.size / Math.min(total, 5)) * 100);

  const closed = trades.filter((t) => t.status === "closed");
  const closedStakes = closed.map((t) => Math.abs(Number(t.quantity) || 0) * (Number(t.entry_price) || 0));
  const closedStakeTotal = closedStakes.reduce((a, b) => a + b, 0) || eps;

  const wins = closed.filter((t) => (Number(t.profit_loss) || 0) > 0).length;
  const winRate = closed.length ? (wins / closed.length) * 100 : 0;

  const grossProfit = closed.reduce((s, t) => s + Math.max(Number(t.profit_loss) || 0, 0), 0);
  const grossLoss = closed.reduce((s, t) => s + Math.max(-(Number(t.profit_loss) || 0), 0), 0);
  const profitFactor = grossLoss > eps ? grossProfit / grossLoss : grossProfit > 0 ? 3 : 0;

  const drawdown = closed.reduce((s, t) => s + Math.max(-(Number(t.profit_loss) || 0), 0), 0) / closedStakeTotal;

  const holds = closed
    .filter((t) => t.closed_at && t.opened_at)
    .map((t) => (new Date(t.closed_at as string).getTime() - new Date(t.opened_at).getTime()) / 3_600_000)
    .filter((h) => Number.isFinite(h) && h >= 0);
  const avgHoldHours = mean(holds);
  // Reasonable demo holding: not 0 minutes, not extremely long. Smooth 0-24h+.
  const holdingScore = clamp(100 - Math.abs(Math.log10(avgHoldHours + 1)) * 35);

  const consistency = clamp(100 - (std(stakePcts) / Math.max(avgStakePct, eps)) * 100);

  const sampleSize = clamp((total / 20) * 100);
  const insufficient = total < 5 || closed.length < 3;

  // Risk tolerance inferred from revealed behavior.
  const riskTolerance = clamp(
    0.45 * clamp(avgStakePct) +
      0.20 * clamp(shortRatio) +
      0.20 * (100 - concentration) +
      0.15 * (100 - clamp(drawdown * 100)),
  );

  // Analysis level inferred from demo-trading quality.
  const analysisLevel = clamp(
    0.25 * clamp(winRate) +
      0.20 * clamp((Math.min(profitFactor, 3) / 3) * 100) +
      0.15 * consistency +
      0.15 * diversification +
      0.10 * holdingScore +
      0.15 * sampleSize,
  ) * (insufficient ? 0.85 : 1);

  return {
    riskTolerance: Math.round(riskTolerance),
    analysisLevel: Math.round(analysisLevel),
    insufficient,
    total,
    closed: closed.length,
    winRate: Math.round(winRate),
    profitFactor: Math.round(profitFactor * 100) / 100,
    avgStakePct: Math.round(avgStakePct * 10) / 10,
    shortRatio: Math.round(shortRatio),
    concentration: Math.round(concentration),
    diversification: Math.round(diversification),
    sampleSize: Math.round(sampleSize),
  };
}

function ScoreBar({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#101c2d]/75 p-5 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-white">{value === null ? "—" : `${value}%`}</p>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" style={{ width: `${value ?? 0}%` }} />
      </div>
    </div>
  );
}

export default function LearnPage() {
  const { language, direction, t } = useLanguage();
  const fa = language === "fa";
  const [trades, setTrades] = useState<Trade[]>([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authenticated, setAuthenticated] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest("/trading/");
      setBalance(Number(result.balance ?? "0") || 0);
      setTrades((result.trades as Trade[]) || []);
      setAuthenticated(true);
    } catch (err) {
      setAuthenticated(false);
      setTrades([]);
      setBalance(0);
      setError(err instanceof Error ? err.message : t("couldNotLoadTrading"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  const score = scoreFromTrades(trades, balance);

  return (
    <main dir={direction} className="page-content space-y-7">
      <section className="relative overflow-hidden rounded-[26px] border border-white/10 bg-gradient-to-br from-[#142b42] via-[#192642] to-[#2b2044] p-6 md:p-9">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-300/10 blur-[90px]" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-300/[0.07] px-3 py-2 text-[10px] font-semibold text-cyan-200">
            <Sparkles size={14} /> {t("cryptoNovaAcademyTag")}
          </div>
          <h1 className="mt-5 text-3xl font-bold text-white md:text-4xl">
            {fa ? "آکادمی: ارزیابی معامله‌گر" : "Academy: Trader Assessment"}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400">
            {fa
              ? "به‌جای دوره، سایت رفتار معاملات آزمایشی شما را می‌سنجد: سطح تحمل ریسک و سطح تحلیل را با درصد ۰–۱۰۰ می‌دهد. تخمین رفتاری است، نه توصیه مالی."
              : "Instead of courses, the site measures your demo-trading behavior: risk tolerance and analysis level on a 0–100% scale. Behavioral estimate, not financial advice."}
          </p>
          <button
            onClick={() => void load()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-semibold text-slate-300 transition hover:border-cyan-300/20 hover:text-cyan-200"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> {t("refresh")}
          </button>
        </div>
      </section>

      {!authenticated && !loading && (
        <div className="rounded-xl border border-rose-300/15 bg-rose-300/[0.06] p-4 text-xs text-rose-200">
          {fa
            ? "برای امتیازدهی باید وارد حساب شوید؛ `/api/trading/` بدون ورود 401 `Authentication required.` می‌دهد."
            : "Sign in to be scored; `/api/trading/` returns 401 `Authentication required.` when not authenticated."}
          {error ? ` (${error})` : ""}
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ScoreBar label={fa ? "سطح تحمل ریسک" : "Risk tolerance"} value={score.riskTolerance} />
        <ScoreBar label={fa ? "سطح تحلیل / مهارت معاملاتی" : "Analysis level / trading skill"} value={score.analysisLevel} />
      </section>

      <section className="rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 p-5 backdrop-blur-xl">
        <h2 className="flex items-center gap-2 font-semibold text-white">
          <Gauge size={17} className="text-purple-300" />
          {fa ? "جزئیات امتیاز" : "Score details"}
        </h2>
        {loading ? (
          <p className="mt-4 text-xs text-slate-500">{t("loading")}</p>
        ) : score.total === 0 ? (
          <p className="mt-4 text-xs text-slate-500">
            {fa ? "هنوز معامله آزمایشی ثبت نشده؛ امتیاز ساخته نمی‌شود." : "No demo trades yet; no score is generated."}
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs md:grid-cols-4">
            <Metric label={fa ? "کل معاملات" : "Total trades"} value={String(score.total)} />
            <Metric label={fa ? "معاملات بسته" : "Closed trades"} value={String(score.closed)} />
            <Metric label={fa ? "نرخ سود" : "Win rate"} value={`${score.winRate}%`} />
            <Metric label={fa ? "Profit factor" : "Profit factor"} value={String(score.profitFactor)} />
            <Metric label={fa ? "میانگین سهم پوزیشن" : "Avg stake %"} value={`${score.avgStakePct}%`} />
            <Metric label={fa ? "نسبت شورت" : "Short ratio"} value={`${score.shortRatio}%`} />
            <Metric label={fa ? "تمرکز یک ارز" : "Concentration"} value={`${score.concentration}%`} />
            <Metric label={fa ? "تنوع" : "Diversification"} value={`${score.diversification}%`} />
          </div>
        )}
        {score.insufficient && score.total > 0 && (
          <p className="mt-4 text-[11px] text-amber-300">
            {fa ? "داده کافی نیست (<۵ معامله یا <۳ بسته)؛ امتیاز با ضریب sampleSize پایین." : "Insufficient data (<5 trades or <3 closed); score is down-weighted."}
          </p>
        )}
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 p-5 backdrop-blur-xl">
          <h3 className="flex items-center gap-2 font-semibold text-white"><TrendingUp size={16} className="text-cyan-300" /> Risk tolerance</h3>
          <p className="mt-2 text-xs leading-6 text-slate-500">
            {fa ? "سهم بزرگ‌تر، شورت، تنوع کمتر و drawdown کمتر." : "Larger stakes, short-selling, less diversification, lower drawdown."}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 p-5 backdrop-blur-xl">
          <h3 className="flex items-center gap-2 font-semibold text-white"><Activity size={16} className="text-emerald-300" /> Analysis level</h3>
          <p className="mt-2 text-xs leading-6 text-slate-500">
            {fa ? "win rate، profit factor، ثبات سایز، تنوع، مدت نگهداری، تعداد نمونه." : "Win rate, profit factor, size consistency, diversification, holding, sample size."}
          </p>
        </div>
      </section>

      <div className="rounded-xl border border-purple-300/10 bg-purple-300/[0.04] p-4 text-xs leading-6 text-slate-400">
        <ShieldCheck className="mr-2 inline text-purple-300" size={14} />
        {fa
          ? "امتیاز روی معاملات آزمایشی (demo) است و نه هوش واقعی و نه سود بازار واقعی. دوره‌ها حذف شدند."
          : "Score uses demo trading, not real market profit. Courses removed."}
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
      <p className="text-[10px] text-slate-500">{label}</p>
      <p className="mt-1 font-semibold text-white">{value}</p>
    </div>
  );
}
