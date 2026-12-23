"use client";

import { useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export default function AssistantWidget() {
  const { language, direction } = useLanguage();
  const fa = language === "fa";
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [matched, setMatched] = useState(false);

  async function ask() {
    if (!question.trim()) return;
    setLoading(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ question }),
      });
      const result = await response.json();
      setAnswer(result.answer || (fa ? "نمی‌دانم." : "I don't know."));
      setMatched(Boolean(result.matched));
    } catch {
      setAnswer(fa ? "دستیار در دسترس نیست." : "Assistant unavailable.");
      setMatched(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div dir={direction} className="fixed bottom-4 right-4 z-[90]">
      {open ? (
        <div className="w-[min(92vw,360px)] rounded-2xl border border-white/10 bg-[#0b1422]/95 p-4 shadow-2xl backdrop-blur-2xl">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-xs font-semibold text-white">
              <MessageCircle size={15} className="text-cyan-300" />
              {fa ? "دستیار سبک CryptoNova" : "CryptoNova light assistant"}
            </p>
            <button onClick={() => setOpen(false)} aria-label={fa ? "بستن" : "Close"} className="rounded-lg p-1 text-slate-500 hover:text-white">
              <X size={16} />
            </button>
          </div>
          <p className="mt-1 text-[9px] text-slate-500">
            {fa ? "دستیار کلیدواژه‌ای فوق‌سبک؛ نه مدل زبانی." : "Ultra-light keyword assistant; not an LLM."}
          </p>

          <div className="mt-3 flex gap-2">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") void ask(); }}
              placeholder={fa ? "سوال بپرسید..." : "Ask a question..."}
              className="h-10 flex-1 rounded-xl border border-white/10 bg-white/[0.035] px-3 text-xs text-white outline-none focus:border-cyan-300/30"
            />
            <button onClick={() => void ask()} disabled={loading} className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-300/10 text-cyan-200 disabled:opacity-50">
              <Send size={15} />
            </button>
          </div>

          {answer && (
            <div className={`mt-3 rounded-xl border p-3 text-xs leading-6 ${matched ? "border-emerald-300/15 bg-emerald-300/[0.04] text-emerald-100" : "border-white/10 bg-white/[0.02] text-slate-300"}`}>
              {answer}
            </div>
          )}
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/10 text-cyan-200 shadow-lg shadow-cyan-500/10 transition hover:bg-cyan-300/20"
          aria-label={fa ? "باز کردن دستیار" : "Open assistant"}
        >
          <MessageCircle size={20} />
        </button>
      )}
    </div>
  );
}
