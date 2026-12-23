"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  User,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useLanguage } from "../components/LanguageProvider";

export default function LoginPage() {
  const { direction, t } = useLanguage();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!identifier.trim() || !password) {
      setError(t("pleaseEnterCredentials"));
      return;
    }

    setLoading(true);

    try {
      await apiRequest("/accounts/login/", {
        method: "POST",
        body: JSON.stringify({
          username: identifier.trim(),
          email: identifier.trim(),
          password,
          remember,
        }),
      });

      window.location.href = "/";
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t("unableToSignIn")
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main dir={direction} className="relative flex min-h-[calc(100vh-80px)] items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute left-1/4 top-10 h-72 w-72 rounded-full bg-cyan-400/[0.08] blur-[100px]" />
      <div className="pointer-events-none absolute bottom-10 right-1/4 h-72 w-72 rounded-full bg-purple-500/[0.09] blur-[100px]" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-white/10 bg-[#101c2d]/85 shadow-2xl backdrop-blur-2xl lg:grid-cols-2">
        <section className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden border-r border-white/[0.07] bg-gradient-to-br from-[#102d43] via-[#172441] to-[#292044] p-10 lg:flex">
          <div className="pointer-events-none absolute -right-24 top-20 h-80 w-80 rounded-full bg-cyan-300/10 blur-[90px]" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-purple-400/10 blur-[90px]" />

          <div className="relative">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-200/20 bg-cyan-300/10 text-lg font-black text-cyan-200">
                C
              </div>
              <span className="text-lg font-bold tracking-wide text-white">
                Crypto<span className="text-cyan-300">Nova</span>
              </span>
            </Link>

            <div className="mt-24">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200/15 bg-cyan-300/[0.06] px-3 py-2 text-[10px] font-semibold tracking-wider text-cyan-200">
                <Sparkles size={13} /> {t("yourCryptoJourney")}
              </div>
              <h1 className="mt-6 max-w-sm text-4xl font-bold leading-tight text-white">
                {t("welcomeBackTitle1")}
                <span className="block bg-gradient-to-r from-cyan-300 to-purple-300 bg-clip-text text-transparent">
                  {t("welcomeBackTitle2")}
                </span>
              </h1>
              <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
                {t("welcomeBackText")}
              </p>
            </div>
          </div>

          <div className="relative rounded-2xl border border-white/10 bg-white/[0.045] p-5">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-emerald-300" size={20} />
              <div>
                <p className="text-xs font-semibold text-white">
                  {t("practiceSafeEnvironment")}
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {t("demoTradingNoFunds")}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center p-6 py-10 sm:p-10">
          <div className="w-full max-w-md">
            <Link href="/" className="mb-10 inline-flex items-center gap-2 lg:hidden">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-300/10 font-black text-cyan-200">
                C
              </span>
              <span className="font-bold text-white">
                Crypto<span className="text-cyan-300">Nova</span>
              </span>
            </Link>

            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                {t("accountAccess")}
              </p>
              <h2 className="mt-3 text-3xl font-bold text-white">{t("signInTitle")}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                {t("signInSubtitle")}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-300">
                  {t("emailAddressOrUsername")}
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    autoComplete="username"
                    required
                    value={identifier}
                    onChange={(event) => setIdentifier(event.target.value)}
                    placeholder="username or you@example.com"
                    className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/40 focus:bg-white/[0.05]"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-300">
                    {t("password")}
                  </label>
                  <button
                    type="button"
                    className="text-[10px] text-cyan-300 transition hover:text-cyan-200"
                    onClick={() => setError(t("passwordRecoveryNotConfigured"))}
                  >
                    {t("forgotPassword")}
                  </button>
                </div>

                <div className="relative">
                  <LockKeyhole size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={t("enterYourPassword")}
                    className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/40 focus:bg-white/[0.05]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
                    aria-label={showPassword ? t("hidePassword") : t("showPassword")}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-400">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  className="h-4 w-4 accent-cyan-400"
                />
                {t("rememberMe")}
              </label>

              {error && (
                <div className="rounded-xl border border-rose-300/15 bg-rose-300/[0.06] p-3 text-xs leading-5 text-rose-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/10 transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
              >
                {loading ? t("signingIn") : t("signIn")}
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>

            <div className="my-7 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/[0.08]" />
              <span className="text-[10px] text-slate-600">{t("newToCryptoNova")}</span>
              <div className="h-px flex-1 bg-white/[0.08]" />
            </div>

            <Link
              href="/register"
              className="flex h-12 w-full items-center justify-center rounded-xl border border-white/10 text-xs font-semibold text-slate-200 transition hover:border-cyan-300/25 hover:bg-white/[0.04]"
            >
              {t("createAnAccount")}
            </Link>

            <p className="mt-8 text-center text-[10px] leading-5 text-slate-600">
              {t("educationalNoFunds")}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
