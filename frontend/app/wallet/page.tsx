"use client";

import { useEffect, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Clock3,
  Coins,
  CreditCard,
  History,
  LockKeyhole,
  Plus,
  ShieldCheck,
  Wallet as WalletIcon,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useLanguage } from "../components/LanguageProvider";

type Transaction = {
  id: number;
  type: "deposit" | "withdrawal";
  amount: string;
  currency: string;
  status: string;
  description?: string;
  created_at: string;
};

export default function WalletPage() {
  const { language, direction, t } = useLanguage();
  const locale = language === "fa" ? "fa-IR" : "en-US";

  const [balance, setBalance] = useState("0");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<"deposit" | "withdrawal" | null>(null);
  const [amount, setAmount] = useState("100");
  const [submitting, setSubmitting] = useState(false);

  async function loadWallet() {
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest<{
        balance: string;
        currency: string;
      }>("/wallet/");

      const wallet = result.wallet as {
        balance: string;
        currency: string;
      };

      setBalance(wallet.balance);

      const records = result.transactions as Transaction[];
      setTransactions(records || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t("couldNotLoadWallet")
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadWallet();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submitTransaction() {
    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {
      setError(t("enterValidAmount"));
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await apiRequest("/wallet/transactions/create/", {
        method: "POST",
        body: JSON.stringify({
          type: modal,
          amount: value,
        }),
      });

      setModal(null);
      setAmount("100");
      await loadWallet();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t("transactionFailed")
      );
    } finally {
      setSubmitting(false);
    }
  }

  const formattedBalance = Number(balance).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <main dir={direction} className="page-content space-y-6">
      <section className="relative overflow-hidden rounded-[26px] border border-white/10 bg-gradient-to-br from-[#102d3b] via-[#14263d] to-[#241d42] p-6 backdrop-blur-2xl md:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-cyan-300/10 blur-[90px]" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-40 w-40 rounded-full bg-purple-400/10 blur-[80px]" />

        <div className="relative">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-cyan-200">
            <WalletIcon size={16} /> {t("cryptoNovaWallet")}
          </div>

          <div className="mt-7 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-xs text-slate-400">{t("totalDemoBalance")}</p>
              <h1 className="mt-3 text-4xl font-bold tracking-tight text-white md:text-5xl">
                ${loading ? "..." : formattedBalance}
              </h1>
              <p className="mt-3 text-xs text-slate-400">
                {t("simulatedUsdtNoFunds")}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  setModal("deposit");
                  setError("");
                }}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-3 text-xs font-bold text-slate-950 transition hover:brightness-110"
              >
                <Plus size={15} /> {t("addDemoFunds")}
              </button>
              <button
                onClick={() => {
                  setModal("withdrawal");
                  setError("");
                }}
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/[0.1]"
              >
                <ArrowUpRight size={15} /> {t("withdraw")}
              </button>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-300/15 bg-rose-300/[0.06] p-4 text-xs text-rose-200">
          <span>{error}</span>
          <button onClick={() => void loadWallet()} className="underline">
            {t("retry")}
          </button>
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          title={t("availableBalance")}
          value={loading ? "..." : `$${Number(balance).toLocaleString(locale)}`}
          icon={<Coins size={18} />}
          color="text-emerald-300"
        />
        <SummaryCard
          title={t("transactions")}
          value={String(transactions.length)}
          icon={<History size={18} />}
          color="text-cyan-300"
        />
        <SummaryCard
          title={t("currency")}
          value="USDT"
          icon={<CreditCard size={18} />}
          color="text-purple-300"
        />
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_.8fr]">
        <div className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/[0.07] p-5">
            <div>
              <h2 className="font-semibold text-white">{t("recentTransactions")}</h2>
              <p className="mt-1 text-xs text-slate-500">
                {t("transactionsSaved")}
              </p>
            </div>
            <History size={18} className="text-slate-500" />
          </div>

          {loading ? (
            <p className="p-8 text-center text-xs text-slate-500">
              {t("loadingTransactions")}
            </p>
          ) : transactions.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">
              {t("noTransactions")}
            </p>
          ) : (
            <div className="divide-y divide-white/[0.055]">
              {transactions.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`rounded-xl p-2.5 ${
                        item.type === "deposit"
                          ? "bg-emerald-300/10 text-emerald-300"
                          : "bg-rose-300/10 text-rose-300"
                      }`}
                    >
                      {item.type === "deposit" ? (
                        <ArrowDownLeft size={18} />
                      ) : (
                        <ArrowUpRight size={18} />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {item.type === "deposit" ? t("deposit") : t("withdrawal")}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        {new Date(item.created_at).toLocaleString(locale)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p
                      className={`text-sm font-semibold ${
                        item.type === "deposit"
                          ? "text-emerald-300"
                          : "text-rose-300"
                      }`}
                    >
                      {item.type === "deposit" ? "+" : "-"}$
                      {Number(item.amount).toLocaleString(locale)}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 text-[9px] text-emerald-300">
                      <Check size={10} /> {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 p-5 backdrop-blur-xl">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-emerald-300" />
              <h2 className="font-semibold text-white">{t("walletSecurity")}</h2>
            </div>
            <p className="mt-3 text-xs leading-6 text-slate-400">
              {t("simulatedWalletText")}
            </p>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-300/10 bg-emerald-300/[0.04] p-3 text-[10px] text-emerald-200">
              <LockKeyhole size={14} />
              {t("demoEnvironmentOnly")}
            </div>
          </div>

          <div className="rounded-2xl border border-cyan-300/10 bg-gradient-to-br from-cyan-300/[0.08] to-blue-500/[0.03] p-5">
            <div className="flex items-center gap-2">
              <Clock3 size={17} className="text-cyan-300" />
              <h2 className="font-semibold text-white">{t("howItWorks")}</h2>
            </div>
            <p className="mt-3 text-xs leading-6 text-slate-400">
              {t("howItWorksText")}
            </p>
          </div>
        </div>
      </section>

      {modal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModal(null);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111e31] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">
                  {modal === "deposit" ? t("addDemoFunds") : t("withdrawDemoFunds")}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {t("simulatedTransactionUsdt")}
                </p>
              </div>
              <button
                onClick={() => setModal(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
                aria-label={t("close")}
              >
                <X size={18} />
              </button>
            </div>

            <label className="mt-6 block text-xs text-slate-400">
              {t("amountUsdt")}
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-white outline-none focus:border-cyan-300/30"
            />

            <div className="mt-3 flex flex-wrap gap-2">
              {[10, 100, 1000].map((value) => (
                <button
                  key={value}
                  onClick={() => setAmount(String(value))}
                  className="rounded-lg border border-white/[0.08] px-3 py-2 text-[10px] text-slate-400 transition hover:border-cyan-300/20 hover:text-cyan-200"
                >
                  ${value.toLocaleString(locale)}
                </button>
              ))}
            </div>

            <button
              onClick={() => void submitTransaction()}
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 py-3 text-xs font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-60"
            >
              <Check size={15} />
              {submitting ? t("processing") : t("confirmDemoTransaction")}
            </button>
            <p className="mt-3 text-center text-[10px] text-slate-600">
              {t("noRealPaymentGateway")}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}

function SummaryCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#101c2d]/75 p-5 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">{title}</p>
        <span className={color}>{icon}</span>
      </div>
      <p className="mt-3 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}
