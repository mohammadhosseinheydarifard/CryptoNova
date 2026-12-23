"use client";

import Link from "next/link";
import Image from "next/image";
import { use, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Bookmark,
  CandlestickChart,
  RefreshCw,
  Share2,
  Wallet,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useLanguage } from "../../components/LanguageProvider";

type CoinDetail = {
  id: string;
  name: string;
  symbol: string;
  image?: { large?: string; small?: string };
  market_cap_rank?: number;
  market_data?: {
    current_price?: { usd?: number };
    market_cap?: { usd?: number };
    total_volume?: { usd?: number };
    price_change_percentage_24h?: number;
    high_24h?: { usd?: number };
    low_24h?: { usd?: number };
    circulating_supply?: number;
    total_supply?: number;
    max_supply?: number | null;
  };
};

type Candle = {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
};

type IndicatorId = "ma" | "rsi" | "macd" | "bb" | "stoch" | "atr";
// Four chart models total: candlestick + 3 non-candlestick models.
type ChartModel = "candles" | "line" | "area" | "bars";
type SeriesValue = number | null;

type IndicatorSet = {
  sma: SeriesValue[];
  ema: SeriesValue[];
  upper: SeriesValue[];
  middle: SeriesValue[];
  lower: SeriesValue[];
  rsi: SeriesValue[];
  macd: SeriesValue[];
  signal: SeriesValue[];
  histogram: SeriesValue[];
  stochastic: SeriesValue[];
  atr: SeriesValue[];
};

const timeframes = [
  { label: "1H", days: "1" },
  { label: "24H", days: "1" },
  { label: "7D", days: "7" },
  { label: "14D", days: "14" },
  { label: "30D", days: "30" },
  { label: "90D", days: "90" },
  { label: "1Y", days: "365" },
];

const indicatorOptions: { id: IndicatorId; key: string; short: string }[] = [
  { id: "ma", key: "movingAverage", short: "SMA / EMA" },
  { id: "rsi", key: "rsi", short: "RSI" },
  { id: "macd", key: "macd", short: "MACD" },
  { id: "bb", key: "bollinger", short: "BB" },
  { id: "stoch", key: "stochastic", short: "Stoch" },
  { id: "atr", key: "atr", short: "ATR" },
];

function formatPrice(value: number | undefined, language: "en" | "fa") {
  if (value === undefined || value === null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat(language === "fa" ? "fa-IR" : "en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  }).format(value);
}

function formatCompact(value: number | undefined, language: "en" | "fa") {
  if (value === undefined || value === null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat(language === "fa" ? "fa-IR" : "en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

function average(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function movingAverage(values: number[], period: number): SeriesValue[] {
  return values.map((_, index) =>
    index < period - 1 ? null : average(values.slice(index - period + 1, index + 1)),
  );
}

function exponentialMovingAverage(values: number[], period: number): SeriesValue[] {
  const result: SeriesValue[] = Array(values.length).fill(null);
  if (values.length < period) return result;
  const multiplier = 2 / (period + 1);
  let previous = average(values.slice(0, period));
  result[period - 1] = previous;
  for (let index = period; index < values.length; index++) {
    previous = (values[index] - previous) * multiplier + previous;
    result[index] = previous;
  }
  return result;
}

function calculateIndicators(candles: Candle[]): IndicatorSet {
  const closes = candles.map((candle) => candle.close);
  const sma = movingAverage(closes, 20);
  const ema = exponentialMovingAverage(closes, 20);
  const upper: SeriesValue[] = [];
  const middle: SeriesValue[] = [];
  const lower: SeriesValue[] = [];

  closes.forEach((_, index) => {
    if (index < 19) {
      upper.push(null);
      middle.push(null);
      lower.push(null);
      return;
    }
    const window = closes.slice(index - 19, index + 1);
    const mean = average(window);
    const variance = average(window.map((value) => (value - mean) ** 2));
    const deviation = Math.sqrt(variance);
    middle.push(mean);
    upper.push(mean + deviation * 2);
    lower.push(mean - deviation * 2);
  });

  const rsi: SeriesValue[] = Array(closes.length).fill(null);
  for (let index = 14; index < closes.length; index++) {
    let gains = 0;
    let losses = 0;
    for (let cursor = index - 13; cursor <= index; cursor++) {
      const difference = closes[cursor] - closes[cursor - 1];
      if (difference > 0) gains += difference;
      else losses += Math.abs(difference);
    }
    const relativeStrength = losses === 0 ? 100 : (gains / 14) / (losses / 14);
    rsi[index] = 100 - 100 / (1 + relativeStrength);
  }

  const ema12 = exponentialMovingAverage(closes, 12);
  const ema26 = exponentialMovingAverage(closes, 26);
  const macd = closes.map((_, index) =>
    ema12[index] === null || ema26[index] === null
      ? null
      : (ema12[index] as number) - (ema26[index] as number),
  );
  const macdStart = macd.findIndex((value) => value !== null);
  const signal: SeriesValue[] = Array(closes.length).fill(null);
  if (macdStart >= 0) {
    const macdTail = macd.slice(macdStart).map((value) => value as number);
    const signalTail = exponentialMovingAverage(macdTail, 9);
    signalTail.forEach((value, index) => {
      signal[macdStart + index] = value;
    });
  }
  const histogram = macd.map((value, index) =>
    value === null || signal[index] === null ? null : value - (signal[index] as number),
  );

  const stochastic: SeriesValue[] = Array(candles.length).fill(null);
  for (let index = 13; index < candles.length; index++) {
    const window = candles.slice(index - 13, index + 1);
    const highest = Math.max(...window.map((candle) => candle.high));
    const lowest = Math.min(...window.map((candle) => candle.low));
    stochastic[index] = highest === lowest
      ? 50
      : ((candles[index].close - lowest) / (highest - lowest)) * 100;
  }

  const atr: SeriesValue[] = Array(candles.length).fill(null);
  const trueRanges = candles.map((candle, index) => {
    if (index === 0) return candle.high - candle.low;
    const previousClose = candles[index - 1].close;
    return Math.max(
      candle.high - candle.low,
      Math.abs(candle.high - previousClose),
      Math.abs(candle.low - previousClose),
    );
  });
  for (let index = 13; index < candles.length; index++) {
    atr[index] = average(trueRanges.slice(index - 13, index + 1));
  }

  return { sma, ema, upper, middle, lower, rsi, macd, signal, histogram, stochastic, atr };
}

function lastValue(values: SeriesValue[]) {
  for (let index = values.length - 1; index >= 0; index--) {
    if (values[index] !== null && Number.isFinite(values[index])) return values[index] as number;
  }
  return null;
}

function makeLinePath(
  values: SeriesValue[],
  xAt: (index: number) => number,
  yAt: (value: number) => number,
) {
  let path = "";
  let drawing = false;
  values.forEach((value, index) => {
    if (value === null || !Number.isFinite(value)) {
      drawing = false;
      return;
    }
    path += `${drawing ? "L" : "M"} ${xAt(index)} ${yAt(value)} `;
    drawing = true;
  });
  return path.trim();
}

export default function CoinDetailPage({
  params,
}: {
  params: Promise<{ coinId: string }>;
}) {
  const { coinId } = use(params);
  const { language, direction, t } = useLanguage();
  const [coin, setCoin] = useState<CoinDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timeframe, setTimeframe] = useState("24H");
  const [candles, setCandles] = useState<Candle[]>([]);
  const [chartLoading, setChartLoading] = useState(true);
  const [chartError, setChartError] = useState("");
  const [activeIndicators, setActiveIndicators] = useState<IndicatorId[]>(["ma", "bb"]);
  const [chartType, setChartType] = useState<ChartModel>("candles");
  const [saved, setSaved] = useState(false);

  async function loadCoin() {
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest<CoinDetail>(
        `/market/coins/${encodeURIComponent(coinId)}/`,
      );
      setCoin(result.data as CoinDetail);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("couldNotLoadAsset"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCoin();
    const interval = window.setInterval(() => void loadCoin(), 60000);
    return () => window.clearInterval(interval);
    // The asset detail request only needs to rerun when the selected asset changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coinId]);

  useEffect(() => {
    let active = true;
    async function loadCandles() {
      setChartLoading(true);
      setChartError("");
      setCandles([]);
      const selected = timeframes.find((item) => item.label === timeframe) ?? timeframes[1];
      try {
        const result = await apiRequest<number[][]>(
          `/market/coins/${encodeURIComponent(coinId)}/ohlc/?days=${selected.days}`,
        );
        if (!active) return;
        const rows = Array.isArray(result.data) ? result.data : [];
        const parsed = rows
          .filter((row) => Array.isArray(row) && row.length >= 5)
          .map((row) => ({
            time: Number(row[0]),
            open: Number(row[1]),
            high: Number(row[2]),
            low: Number(row[3]),
            close: Number(row[4]),
          }))
          .filter((row) =>
            [row.time, row.open, row.high, row.low, row.close].every(Number.isFinite),
          );
        setCandles(parsed);
      } catch (err) {
        if (active) {
          setChartError(err instanceof Error ? err.message : t("chartUnavailable"));
        }
      } finally {
        if (active) setChartLoading(false);
      }
    }
    void loadCandles();
    return () => {
      active = false;
    };
  }, [coinId, timeframe, t]);

  const market = coin?.market_data;
  const price = market?.current_price?.usd ?? 0;
  const change = market?.price_change_percentage_24h ?? 0;
  const indicators = useMemo(() => calculateIndicators(candles), [candles]);

  const chartGeometry = useMemo(() => {
    if (!candles.length) return null;
    const width = 1000;
    const height = 370;
    const left = 12;
    const right = 12;
    const top = 18;
    const bottom = 20;
    const rawMin = Math.min(...candles.map((candle) => candle.low));
    const rawMax = Math.max(...candles.map((candle) => candle.high));
    const padding = (rawMax - rawMin || rawMax * 0.02 || 1) * 0.08;
    const min = rawMin - padding;
    const max = rawMax + padding;
    const plotHeight = height - top - bottom;
    const plotWidth = width - left - right;
    const xAt = (index: number) => left + (index / Math.max(1, candles.length - 1)) * plotWidth;
    const yAt = (value: number) => top + ((max - value) / (max - min || 1)) * plotHeight;
    const candleWidth = Math.max(2, Math.min(10, (plotWidth / candles.length) * 0.62));
    return { width, height, left, right, top, bottom, min, max, xAt, yAt, candleWidth };
  }, [candles]);

  const smaPath = chartGeometry ? makeLinePath(indicators.sma, chartGeometry.xAt, chartGeometry.yAt) : "";
  const emaPath = chartGeometry ? makeLinePath(indicators.ema, chartGeometry.xAt, chartGeometry.yAt) : "";
  const upperPath = chartGeometry ? makeLinePath(indicators.upper, chartGeometry.xAt, chartGeometry.yAt) : "";
  const middlePath = chartGeometry ? makeLinePath(indicators.middle, chartGeometry.xAt, chartGeometry.yAt) : "";
  const lowerPath = chartGeometry ? makeLinePath(indicators.lower, chartGeometry.xAt, chartGeometry.yAt) : "";

  // Non-candlestick models use close prices on the same geometry as candles.
  const closePath = chartGeometry
    ? makeLinePath(candles.map((candle) => candle.close), chartGeometry.xAt, chartGeometry.yAt)
    : "";
  const baseline = chartGeometry ? chartGeometry.height - chartGeometry.bottom : 0;
  const areaPath =
    chartGeometry && closePath
      ? `${closePath} L ${chartGeometry.xAt(candles.length - 1)} ${baseline} L ${chartGeometry.xAt(0)} ${baseline} Z`
      : "";
  const chartModelLabel =
    chartType === "candles" ? t("candlesOnly")
      : chartType === "line" ? "Line"
        : chartType === "area" ? "Area"
          : "OHLC Bars";

  function toggleIndicator(indicator: IndicatorId) {
    setActiveIndicators((current) =>
      current.includes(indicator)
        ? current.filter((item) => item !== indicator)
        : [...current, indicator],
    );
  }

  function formatTime(timestamp: number) {
    return new Intl.DateTimeFormat(language === "fa" ? "fa-IR" : "en-US", {
      month: "short",
      day: "numeric",
    }).format(new Date(timestamp));
  }

  const readings = [
    { id: "rsi" as const, title: "RSI (14)", value: lastValue(indicators.rsi), suffix: "", color: "text-cyan-200" },
    { id: "macd" as const, title: "MACD (12, 26, 9)", value: lastValue(indicators.macd), suffix: "", color: "text-purple-200" },
    { id: "stoch" as const, title: "Stochastic (14)", value: lastValue(indicators.stochastic), suffix: "%", color: "text-blue-200" },
    { id: "atr" as const, title: "ATR (14)", value: lastValue(indicators.atr), suffix: "", color: "text-amber-200" },
  ];

  return (
    <main dir={direction} className="page-content space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/market"
          className="inline-flex items-center gap-2 text-xs text-slate-400 transition hover:text-cyan-300"
        >
          {direction === "rtl" ? <ArrowLeft className="rotate-180" size={15} /> : <ArrowLeft size={15} />}
          {t("backToMarket")}
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSaved((value) => !value)}
            className={`rounded-xl border p-2.5 transition ${
              saved
                ? "border-amber-300/20 bg-amber-300/10 text-amber-300"
                : "border-white/10 text-slate-400 hover:text-white"
            }`}
            aria-label={t("saveAsset")}
          >
            <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
          </button>
          <button
            onClick={() => navigator.clipboard?.writeText(window.location.href)}
            className="rounded-xl border border-white/10 p-2.5 text-slate-400 transition hover:text-white"
            aria-label={t("copyPageLink")}
          >
            <Share2 size={16} />
          </button>
          <button
            onClick={() => void loadCoin()}
            className="rounded-xl border border-white/10 p-2.5 text-slate-400 transition hover:text-white"
            aria-label={t("refreshAsset")}
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-300/15 bg-rose-300/[0.06] p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {loading && !coin ? (
        <div className="rounded-2xl border border-white/10 bg-[#101c2d]/75 p-10 text-center text-xs text-slate-500">
          {t("loadingAsset")}
        </div>
      ) : coin ? (
        <>
          <section className="rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 p-5 backdrop-blur-xl md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div className="flex items-center gap-4">
                {coin.image?.large ? (
                  <Image
                    src={coin.image.large}
                    alt={`${coin.name} logo`}
                    width={56}
                    height={56}
                    className="h-14 w-14 rounded-full"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-300/10 text-2xl text-cyan-200">◈</div>
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-bold text-white">{coin.name}</h1>
                    <span className="rounded-md border border-white/10 px-2 py-1 text-[10px] uppercase text-slate-400">{coin.symbol}</span>
                    {coin.market_cap_rank && (
                      <span className="rounded-md bg-white/[0.05] px-2 py-1 text-[10px] text-slate-400">{t("rank")} #{coin.market_cap_rank}</span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">{t("cryptoOverview")}</p>
                </div>
              </div>
              <div className="text-start">
                <p className="text-3xl font-bold tracking-tight text-white">${formatPrice(price, language)}</p>
                <p className={`mt-2 flex items-center gap-1 text-xs font-semibold ${change >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                  {change >= 0 ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
                  {change >= 0 ? "+" : ""}{formatPrice(change, language)}% (24h)
                </p>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-4 border-t border-white/[0.06] pt-5 md:grid-cols-4">
              <InfoItem label={t("marketCap")} value={market?.market_cap?.usd ? `$${formatCompact(market.market_cap.usd, language)}` : "—"} />
              <InfoItem label={t("volume24h")} value={market?.total_volume?.usd ? `$${formatCompact(market.total_volume.usd, language)}` : "—"} />
              <InfoItem label={t("high24h")} value={market?.high_24h?.usd ? `$${formatPrice(market.high_24h.usd, language)}` : "—"} />
              <InfoItem label={t("low24h")} value={market?.low_24h?.usd ? `$${formatPrice(market.low_24h.usd, language)}` : "—"} />
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] p-5">
              <div>
                <div className="flex items-center gap-2">
                  <CandlestickChart size={18} className="text-cyan-300" />
                  <h2 className="font-semibold text-white">{t("priceChart")}</h2>
                </div>
                <p className="mt-1 text-[10px] text-slate-500">{t("chartHistory")}</p>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {(["candles", "line", "area", "bars"] as ChartModel[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setChartType(mode)}
                    aria-pressed={chartType === mode}
                    className={`rounded-lg border px-3 py-2 text-[10px] font-semibold transition ${
                      chartType === mode
                        ? "border-cyan-300/25 bg-cyan-300/10 text-cyan-200"
                        : "border-white/[0.07] text-slate-500 hover:bg-white/[0.04] hover:text-white"
                    }`}
                  >
                    {mode === "candles" ? t("candlesOnly") : mode === "line" ? "Line" : mode === "area" ? "Area" : "OHLC Bars"}
                  </button>
                ))}
                <div className="flex items-center gap-2 rounded-xl border border-cyan-300/10 bg-cyan-300/[0.05] px-3 py-2 text-[10px] font-semibold text-cyan-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  {chartModelLabel}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-white/[0.06] px-5 py-3">
              {timeframes.map((item) => (
                <button
                  key={item.label}
                  onClick={() => setTimeframe(item.label)}
                  className={`rounded-lg px-3 py-2 text-[10px] font-semibold transition ${
                    timeframe === item.label
                      ? "bg-cyan-300/10 text-cyan-200"
                      : "text-slate-500 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="p-3 md:p-5">
              <div className="relative min-h-[300px] overflow-hidden rounded-xl border border-white/[0.04] bg-[#091321]/85 p-2 md:min-h-[390px]">
                {chartLoading ? (
                  <div className="flex min-h-[280px] items-center justify-center text-xs text-slate-500">{t("chartLoading")}</div>
                ) : chartError ? (
                  <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 text-center text-xs text-rose-200">
                    <span>{t("chartUnavailable")}</span>
                    <span className="max-w-lg text-[10px] text-slate-500">{chartError}</span>
                  </div>
                ) : !candles.length || !chartGeometry ? (
                  <div className="flex min-h-[280px] items-center justify-center text-xs text-slate-500">{t("noChartData")}</div>
                ) : (
                  <>
                    <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-wrap gap-x-4 gap-y-1 text-[9px]">
                      {activeIndicators.includes("ma") && <span className="text-amber-200">SMA 20 / EMA 20</span>}
                      {activeIndicators.includes("bb") && <span className="text-purple-200">Bollinger Bands 20, 2</span>}
                      <span className="text-slate-500">{t("selectedRange")}: {timeframe}</span>
                    </div>
                    <svg
                      viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                      preserveAspectRatio="none"
                      className="h-[285px] w-full md:h-[365px]"
                      role="img"
                      aria-label={`${coin.name} ${chartModelLabel}`}
                    >
                      {[0, 1, 2, 3, 4].map((line) => {
                        const y = chartGeometry.top + (line / 4) * (chartGeometry.height - chartGeometry.top - chartGeometry.bottom);
                        return <line key={line} x1={chartGeometry.left} x2={chartGeometry.width - chartGeometry.right} y1={y} y2={y} stroke="rgba(148,163,184,.10)" strokeDasharray="4 7" />;
                      })}
                      {chartType === "candles" && candles.map((candle, index) => {
                        const x = chartGeometry.xAt(index);
                        const rising = candle.close >= candle.open;
                        const color = rising ? "#34d399" : "#fb7185";
                        const bodyTop = chartGeometry.yAt(Math.max(candle.open, candle.close));
                        const bodyBottom = chartGeometry.yAt(Math.min(candle.open, candle.close));
                        const bodyHeight = Math.max(1.5, bodyBottom - bodyTop);
                        return (
                          <g key={`${candle.time}-${index}`}>
                            <line x1={x} x2={x} y1={chartGeometry.yAt(candle.high)} y2={chartGeometry.yAt(candle.low)} stroke={color} strokeWidth="1.5" />
                            <rect
                              x={x - chartGeometry.candleWidth / 2}
                              y={bodyTop}
                              width={chartGeometry.candleWidth}
                              height={bodyHeight}
                              rx="1"
                              fill={color}
                              opacity=".92"
                            >
                              <title>{`${formatTime(candle.time)} · O ${formatPrice(candle.open, language)} · H ${formatPrice(candle.high, language)} · L ${formatPrice(candle.low, language)} · C ${formatPrice(candle.close, language)}`}</title>
                            </rect>
                          </g>
                        );
                      })}
                      {chartType === "line" && closePath && (
                        <path d={closePath} fill="none" stroke="#22d3ee" strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
                      )}
                      {chartType === "area" && areaPath && (
                        <>
                          <defs>
                            <linearGradient id={`area-${coin.id}`} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#22d3ee" stopOpacity=".28" />
                              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <path d={areaPath} fill={`url(#area-${coin.id})`} stroke="none" />
                          <path d={closePath} fill="none" stroke="#22d3ee" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
                        </>
                      )}
                      {chartType === "bars" && candles.map((candle, index) => {
                        const x = chartGeometry.xAt(index);
                        const color = candle.close >= candle.open ? "#34d399" : "#fb7185";
                        return (
                          <g key={`bar-${candle.time}-${index}`}>
                            <line x1={x} x2={x} y1={chartGeometry.yAt(candle.high)} y2={chartGeometry.yAt(candle.low)} stroke={color} strokeWidth="1.4" />
                            <line x1={x - chartGeometry.candleWidth / 2} x2={x} y1={chartGeometry.yAt(candle.open)} y2={chartGeometry.yAt(candle.open)} stroke={color} strokeWidth="1.4" />
                            <line x1={x} x2={x + chartGeometry.candleWidth / 2} y1={chartGeometry.yAt(candle.close)} y2={chartGeometry.yAt(candle.close)} stroke={color} strokeWidth="1.4" />
                          </g>
                        );
                      })}
                      {activeIndicators.includes("bb") && (
                        <>
                          <path d={upperPath} fill="none" stroke="#a78bfa" strokeWidth="1.5" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
                          <path d={middlePath} fill="none" stroke="#c4b5fd" strokeWidth="1" opacity=".65" vectorEffect="non-scaling-stroke" />
                          <path d={lowerPath} fill="none" stroke="#a78bfa" strokeWidth="1.5" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
                        </>
                      )}
                      {activeIndicators.includes("ma") && (
                        <>
                          <path d={smaPath} fill="none" stroke="#fbbf24" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
                          <path d={emaPath} fill="none" stroke="#22d3ee" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
                        </>
                      )}
                    </svg>
                    <div className="flex justify-between px-2 pt-1 text-[9px] text-slate-600">
                      <span>{formatTime(candles[0].time)}</span>
                      <span>{formatTime(candles[Math.floor(candles.length / 2)].time)}</span>
                      <span>{formatTime(candles[candles.length - 1].time)}</span>
                    </div>
                  </>
                )}
              </div>
              {candles.length > 0 && !chartLoading && (
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 px-2 text-[9px] text-slate-500">
                  <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-emerald-400" /> {t("bullish")}</span>
                  <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-rose-400" /> {t("bearish")}</span>
                  {activeIndicators.includes("ma") && <><span className="text-amber-200">— SMA 20</span><span className="text-cyan-200">— EMA 20</span></>}
                  {activeIndicators.includes("bb") && <span className="text-purple-200">- - Bollinger Bands</span>}
                </div>
              )}
            </div>

            <div className="border-t border-white/[0.06] p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-white">{t("indicators")}</h3>
                <span className="text-[9px] text-slate-600">{activeIndicators.length} / 6 {t("activeCount")}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {indicatorOptions.map((indicator) => {
                  const active = activeIndicators.includes(indicator.id);
                  return (
                    <button
                      key={indicator.id}
                      onClick={() => toggleIndicator(indicator.id)}
                      aria-pressed={active}
                      className={`rounded-lg border px-3 py-2 text-[10px] font-medium transition ${
                        active
                          ? "border-purple-300/25 bg-purple-300/10 text-purple-100"
                          : "border-white/[0.07] text-slate-500 hover:border-white/15 hover:text-white"
                      }`}
                    >
                      {t(indicator.key)}
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-[10px] leading-5 text-slate-600">{t("indicatorHelp")}</p>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Activity size={16} className="text-cyan-300" />
              <h2 className="text-sm font-semibold text-white">{t("indicatorReadings")}</h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {readings.filter((item) => activeIndicators.includes(item.id)).map((item) => (
                <div key={item.id} className="rounded-xl border border-white/[0.08] bg-[#101c2d]/70 p-4">
                  <p className="text-[10px] text-slate-500">{item.title}</p>
                  <p className={`mt-2 text-lg font-bold tabular-nums ${item.color}`}>
                    {item.value === null ? t("noIndicatorData") : `${formatPrice(item.value, language)}${item.suffix}`}
                  </p>
                </div>
              ))}
              {activeIndicators.includes("ma") && (
                <div className="rounded-xl border border-white/[0.08] bg-[#101c2d]/70 p-4">
                  <p className="text-[10px] text-slate-500">SMA / EMA (20)</p>
                  <div className="mt-2 flex flex-wrap gap-3 text-sm font-bold tabular-nums">
                    <span className="text-amber-200">{lastValue(indicators.sma) === null ? "—" : formatPrice(lastValue(indicators.sma) as number, language)}</span>
                    <span className="text-cyan-200">{lastValue(indicators.ema) === null ? "—" : formatPrice(lastValue(indicators.ema) as number, language)}</span>
                  </div>
                </div>
              )}
              {activeIndicators.includes("bb") && (
                <div className="rounded-xl border border-white/[0.08] bg-[#101c2d]/70 p-4">
                  <p className="text-[10px] text-slate-500">Bollinger upper / lower</p>
                  <div className="mt-2 flex flex-wrap gap-3 text-sm font-bold tabular-nums">
                    <span className="text-purple-200">{lastValue(indicators.upper) === null ? "—" : formatPrice(lastValue(indicators.upper) as number, language)}</span>
                    <span className="text-slate-300">{lastValue(indicators.lower) === null ? "—" : formatPrice(lastValue(indicators.lower) as number, language)}</span>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 p-5 backdrop-blur-xl">
              <div className="flex items-center gap-2">
                <Activity size={17} className="text-cyan-300" />
                <h2 className="font-semibold text-white">{t("supplyInformation")}</h2>
              </div>
              <div className="mt-5 space-y-4">
                <InfoItem label={t("circulatingSupply")} value={market?.circulating_supply ? formatCompact(market.circulating_supply, language) : "—"} />
                <InfoItem label={t("totalSupply")} value={market?.total_supply ? formatCompact(market.total_supply, language) : "—"} />
                <InfoItem label={t("maxSupply")} value={market?.max_supply ? formatCompact(market.max_supply, language) : t("notAvailable")} />
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 p-5 backdrop-blur-xl">
              <div className="flex items-center gap-2">
                <BarChart3 size={17} className="text-purple-300" />
                <h2 className="font-semibold text-white">{t("practiceTrading")}</h2>
              </div>
              <p className="mt-4 text-xs leading-6 text-slate-400">
                {t("practiceDescription").replace("{coin}", coin.name)}
              </p>
              <Link
                href="/trade"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-4 py-3 text-xs font-bold text-slate-950 transition hover:brightness-110"
              >
                <Wallet size={15} /> {t("openDemoTrading")}
              </Link>
            </div>
          </section>
        </>
      ) : null}

      <p className="text-center text-[10px] text-slate-600">{t("marketDisclaimer")}</p>
    </main>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}
