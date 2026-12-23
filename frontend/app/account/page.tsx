
"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  Check,
  ChevronRight,
  Globe,
  LogOut,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useLanguage } from "../components/LanguageProvider";

type AccountUser = {
  id: number;
  name: string;
  email: string;
};

export default function AccountPage() {
  const { language, setLanguage, direction, t } = useLanguage();
  const [user, setUser] = useState<AccountUser | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [marketAlerts, setMarketAlerts] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAccount() {
      try {
        const result = await apiRequest("/accounts/me/");

        if (result.authenticated && result.user) {
          const accountUser = result.user as AccountUser;
          setUser(accountUser);
          setName(accountUser.name || "");
          setEmail(accountUser.email || "");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : t("couldNotLoadAccount"));
      } finally {
        setLoading(false);
      }
    }

    void loadAccount();
  }, [t]);

  async function saveProfile() {
    if (!user) {
      setError(t("pleaseSignInEdit"));
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const result = await apiRequest("/accounts/profile/", {
        method: "POST",
        body: JSON.stringify({ name }),
      });

      const updatedUser = result.user as AccountUser;
      setUser(updatedUser);
      setName(updatedUser.name);
      setMessage(t("profileUpdated"));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("couldNotSaveProfile"));
    } finally {
      setSaving(false);
    }
  }

  async function logoutUser() {
    setError("");

    try {
      await apiRequest("/accounts/logout/", {
        method: "POST",
        body: JSON.stringify({}),
      });

      window.location.href = "/login";
    } catch (err) {
      setError(err instanceof Error ? err.message : t("couldNotLogOut"));
    }
  }

  return (
    <main dir={direction} className="page-content space-y-6">
      <section>
        <h1 className="text-2xl font-bold text-white">{t("accountSettings")}</h1>
        <p className="mt-2 text-xs text-slate-500">
          {t("manageProfile")}
        </p>
      </section>

      {error && (
        <div className="rounded-xl border border-rose-300/15 bg-rose-300/[0.06] p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 p-5 backdrop-blur-xl md:p-7">
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-300/15 bg-gradient-to-br from-cyan-300/15 to-purple-400/15 text-3xl font-bold text-cyan-200">
            {name ? name.slice(0, 1).toUpperCase() : "CN"}
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">
              {loading ? t("loading") : user ? name : t("guestAccount")}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {user ? email : t("notSignedIn")}
            </p>
            <span className="mt-3 inline-flex rounded-lg border border-cyan-300/10 bg-cyan-300/[0.05] px-2.5 py-1.5 text-[9px] text-cyan-200">
              {user ? t("registeredAccount") : t("guest")}
            </span>
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
        <div className="rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 p-5 backdrop-blur-xl md:p-6">
          <div className="flex items-center gap-2">
            <User size={17} className="text-cyan-300" />
            <h2 className="font-semibold text-white">{t("personalInformation")}</h2>
          </div>

          <label className="mb-2 mt-6 block text-xs text-slate-400">
            {t("displayName")}
          </label>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={!user}
            className="account-input"
          />

          <label className="mb-2 mt-5 block text-xs text-slate-400">
            {t("emailAddress")}
          </label>
          <input
            value={email}
            disabled
            type="email"
            className="account-input opacity-60"
          />

          {message && (
            <p className="mt-4 flex items-center gap-2 text-xs text-emerald-300">
              <Check size={14} /> {message}
            </p>
          )}

          <button
            onClick={() => void saveProfile()}
            disabled={saving || !user}
            className="mt-6 flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-3 text-xs font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-50"
          >
            <Save size={15} /> {saving ? t("saving") : t("saveChanges")}
          </button>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-white/[0.09] bg-[#101c2d]/75 p-5 backdrop-blur-xl">
            <div className="flex items-center gap-2">
              <Globe size={17} className="text-purple-300" />
              <h2 className="font-semibold text-white">{t("preferences")}</h2>
            </div>

            <label className="mt-5 block text-xs text-slate-400">{t("language")}</label>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value === "fa" ? "fa" : "en")}
              className="account-input mt-2"
            >
              <option value="en">English</option>
              <option value="fa">فارسی</option>
            </select>

            <div className="mt-5 space-y-4">
              <ToggleRow
                title={t("marketAlerts")}
                description={t("marketAlertsDesc")}
                checked={marketAlerts}
                onChange={setMarketAlerts}
                icon={<Bell size={15} />}
              />
              <ToggleRow
                title={t("securityAlerts")}
                description={t("securityAlertsDesc")}
                checked={securityAlerts}
                onChange={setSecurityAlerts}
                icon={<ShieldCheck size={15} />}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-300/10 bg-emerald-300/[0.04] p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-emerald-300" />
              <h2 className="font-semibold text-white">{t("accountSecurity")}</h2>
            </div>
            <p className="mt-3 text-xs leading-6 text-slate-400">
              {t("accountSecurityText")}
            </p>
          </div>

          {user ? (
            <button
              onClick={() => void logoutUser()}
              className="flex w-full items-center justify-between rounded-xl border border-rose-300/10 bg-rose-300/[0.035] p-4 text-xs font-semibold text-rose-300 transition hover:bg-rose-300/[0.08]"
            >
              <span className="flex items-center gap-2">
                <LogOut size={15} /> {t("signOut")}
              </span>
              <ChevronRight size={15} />
            </button>
          ) : (
            <a
              href="/login"
              className="flex w-full items-center justify-center rounded-xl border border-cyan-300/15 bg-cyan-300/[0.05] p-4 text-xs font-semibold text-cyan-200"
            >
              {t("signIn")}
            </a>
          )}
        </div>
      </section>

      <style jsx>{`
        .account-input {
          width: 100%;
          border: 1px solid rgba(255, 255, 255, 0.09);
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.035);
          padding: 12px 14px;
          color: white;
          font-size: 12px;
          outline: none;
        }
        .account-input:focus {
          border-color: rgba(34, 211, 238, 0.35);
        }
        .account-input:disabled {
          cursor: not-allowed;
        }
        .account-input option {
          background: #101c2d;
          color: white;
        }
      `}</style>
    </main>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  onChange,
  icon,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="text-slate-400">{icon}</span>
        <div>
          <p className="text-xs font-semibold text-white">{title}</p>
          <p className="mt-1 text-[10px] text-slate-500">{description}</p>
        </div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-cyan-400" : "bg-slate-700"
        }`}
        role="switch"
        aria-checked={checked}
        aria-label={title}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}
