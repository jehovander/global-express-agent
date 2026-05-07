"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useLang } from "@/lib/i18n";

interface Props {
  destinationCountry?: string;
  intent?: string;
}

export default function LeadForm({ destinationCountry, intent }: Props) {
  const { t } = useLang();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError(t.errors.leadInvalid);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          whatsapp,
          destinationCountry,
          intent,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setSubmitted(true);
    } catch {
      setError(t.errors.network);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex items-center gap-2 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-200 text-sm">
        <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
        <span>{t.chat.submitted}</span>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 p-4 bg-zinc-900/50 border border-violet-500/30 rounded-lg">
      <div>
        <h4 className="text-sm font-semibold text-zinc-100">{t.chat.leadFormTitle}</h4>
        <p className="text-xs text-zinc-400 mt-0.5">{t.chat.leadFormSubtitle}</p>
      </div>

      <div className="space-y-2">
        <input
          type="text"
          placeholder={t.chat.nameLabel}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500"
          required
        />
        <input
          type="email"
          placeholder={t.chat.emailLabel}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500"
          required
        />
        <input
          type="tel"
          placeholder={t.chat.whatsappLabel}
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500"
        />
      </div>

      {error && (
        <p className="text-xs text-red-300">{error}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors"
      >
        {t.chat.submit}
      </button>
    </form>
  );
}
