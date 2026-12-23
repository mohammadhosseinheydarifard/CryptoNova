"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useLanguage } from "../components/LanguageProvider";

export default function RegisterPage() {
  const { direction, t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError(t("passwordMin8"));
      return;
    }

    if (password !== confirmPassword) {
      setError(t("passwordsDoNotMatch"));
      return;
    }

    if (!accepted) {
      setError(t("acceptTerms"));
      return;
    }

    setLoading(true);

    try {
      await apiRequest("/accounts/register/", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      window.location.href = "/";
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t("unableToCreateAccount")
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main dir={direction} className="relative flex min-h-[calc(100vh-80px)] items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute left-10 top-10 h-72 w-72 rounded-full bg-cyan-400/[0.08] blur-[100px]" />
      <div className="pointer-events-none absolute bottom-10 right-10 h-72 w-72 rounded-full bg-purple-500/[0.09] blur-[100px]" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-white/10 bg-[#101c2d]/85 shadow-2xl backdrop-blur-2xl lg:grid-cols-2">
        <section className="relative hidden min-h-[700px] flex-col justify-between overflow-hidden border-r border-white/[0.07] bg-gradient-to-br from-[#102d43] via-[#172441] to-[#292044] p-10 lg:flex">
          <div className="pointer-events-none absolute -right-20 top-20 h-80 w-80 rounded-full bg-cyan-300/10 blur-[90px]" />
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
              <div className="inline-flex items-center gap-2 rounded-full border border-purple-200/15 bg-purple-300/[0.06] px-3 py-2 text-[10px] font-semibold tracking-wider text-purple-200">
                <Sparkles size={13} /> {t("startYourJourney")}
              </div>
              <h1 className="mt-6 max-w-sm text-4xl font-bold leading-tight text-white">
                {t("buildKnowledgeTitle1")}
                <span className="block bg-gradient-to-r from-cyan-300 to-purple-300 bg-clip-text text-transparent">
                  {t("buildKnowledgeTitle2")}
                </span>
              </h1>
              <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
                {t("registerDescription")}
              </p>
            </div>
          </div>

          <div className="relative rounded-2xl border border-white/10 bg-white/[0.045] p-5">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-emerald-300" size={20} />
              <div>
                <p className="text-xs font-semibold text-white">
                  {t("learnBeforeTrade")}
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {t("educationalToolsSimulatedPractice")}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center p-6 py-10 sm:p-10">
          <div className="w-full max-w-md">
            <Link href="/" className="mb-8 inline-flex items-center gap-2 lg:hidden">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-300/10 font-black text-cyan-200">
                C
              </span>
              <span className="font-bold text-white">
                Crypto<span className="text-cyan-300">Nova</span>
              </span>
            </Link>

            <div className="mb-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                {t("getStarted")}
              </p>
              <h2 className="mt-3 text-3xl font-bold text-white">
                {t("createAccountTitle")}
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                {t("joinCryptoNova")}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-300">
                  {t("fullName")}
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    autoComplete="name"
                    required
                    placeholder={t("yourName")}
                    className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/40"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-slate-300">
                  {t("emailAddress")}
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                    className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/40"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-slate-300">
                  {t("password")}
                </label>
                <div className="relative">
                  <LockKeyhole size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    placeholder={t("atLeast8Chars")}
                    className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                    aria-label={showPassword ? t("hidePassword") : t("showPassword")}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-slate-300">
                  {t("confirmPassword")}
                </label>
                <div className="relative">
                  <LockKeyhole size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                    required
                    placeholder={t("repeatYourPassword")}
                    className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/40"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2 pt-1 text-[10px] leading-5 text-slate-400">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(event) => setAccepted(event.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-cyan-400"
                />
                <span>
                  {t("termsAgreement")}
                </span>
              </label>

              {error && (
                <div className="rounded-xl border border-rose-300/15 bg-rose-300/[0.06] p-3 text-xs leading-5 text-rose-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/10 transition hover:brightness-110 disabled:opacity-60"
              >
                {loading ? t("creatingAccount") : t("createAccount")}
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>

            <p className="mt-7 text-center text-xs text-slate-500">
              {t("alreadyHaveAccount")}{" "}
              <Link
                href="/login"
                className="font-semibold text-cyan-300 transition hover:text-cyan-200"
              >
                {t("signInTitle")}
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
