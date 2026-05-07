"use client";

import { Code2, Plane, Ship, Package, Truck, Mail, Sparkles, MessageSquare } from "lucide-react";
import { useLang } from "@/lib/i18n";
import LanguageToggle from "./LanguageToggle";
import FloatingChat from "./FloatingChat";
import WhatsAppButton from "./WhatsAppButton";
import type { PublicBusinessConfig } from "@/lib/business-config";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  plane: Plane,
  ship: Ship,
  box: Package,
  truck: Truck,
  mail: Mail,
};

interface Props {
  business: PublicBusinessConfig;
  sourceUrl?: string;
}

export default function PageContent({ business, sourceUrl }: Props) {
  const { t } = useLang();

  const transitData = [
    { country: "Venezuela", flag: "🇻🇪", air: "7-14 días", sea: "3-5 sem" },
    { country: "Colombia", flag: "🇨🇴", air: "2-9 días", sea: "3-4 sem" },
    { country: "México", flag: "🇲🇽", air: "3-7 días", sea: "2-4 sem" },
    { country: "Perú", flag: "🇵🇪", air: "5-10 días", sea: "4-5 sem" },
    { country: "Ecuador", flag: "🇪🇨", air: "5-10 días", sea: "3-4 sem" },
    { country: "Chile", flag: "🇨🇱", air: "7-12 días", sea: "4-6 sem" },
  ];

  return (
    <main className="flex-1 flex flex-col">
      {/* HERO */}
      <section className="hero-gradient">
        <div className="max-w-5xl mx-auto px-6 pt-10 sm:pt-16 pb-12">
          {/* Top bar */}
          <div className="flex items-center justify-between gap-4 mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-violet-300 bg-violet-500/10 border border-violet-500/30 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              {t.hero.badge}
            </div>
            <div className="flex items-center gap-2">
              <LanguageToggle />
              {sourceUrl && (
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>{t.hero.ctaSecondary}</span>
                </a>
              )}
            </div>
          </div>

          {/* Hero copy */}
          <div className="max-w-3xl">
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.1] mb-5">
              <span className="block">{t.hero.titleA}</span>
              <span className="block bg-gradient-to-r from-violet-300 to-emerald-300 bg-clip-text text-transparent">
                {t.hero.titleB}
              </span>
            </h1>
            <p className="text-zinc-400 text-lg leading-relaxed mb-6">
              {t.hero.description}
            </p>

            <div className="flex flex-wrap gap-3 items-center">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("open-chat"))}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                {t.hero.ctaPrimary}
              </button>
              <WhatsAppButton whatsappLink={business.whatsappLink} />
            </div>

            <p className="text-xs text-zinc-500 mt-5">
              {business.name} · {business.originCity} · {business.phone}
            </p>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="border-t border-zinc-900">
        <div className="max-w-5xl mx-auto px-6 py-12">
          <div className="mb-8">
            <h2 className="text-xl sm:text-2xl font-semibold mb-1">{t.services.heading}</h2>
            <p className="text-zinc-500 text-sm">{t.services.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {t.services.items.map((item, i) => {
              const Icon = ICON_MAP[item.icon] ?? Package;
              return (
                <div
                  key={i}
                  className="p-4 bg-zinc-900/40 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-colors"
                >
                  <Icon className="w-5 h-5 text-violet-300 mb-3" />
                  <h3 className="text-sm font-semibold text-zinc-100 mb-1">{item.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ROUTES */}
      <section className="border-t border-zinc-900">
        <div className="max-w-5xl mx-auto px-6 py-12">
          <div className="mb-6">
            <h2 className="text-xl sm:text-2xl font-semibold mb-1">{t.routes.heading}</h2>
            <p className="text-zinc-500 text-sm">{t.routes.subtitle}</p>
          </div>

          <div className="overflow-hidden border border-zinc-800 rounded-xl">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-zinc-900/60 text-xs uppercase tracking-wider text-zinc-500">
                  <th className="text-left px-4 py-3 font-medium">País</th>
                  <th className="text-left px-4 py-3 font-medium">✈️ Aéreo</th>
                  <th className="text-left px-4 py-3 font-medium">🚢 Marítimo</th>
                </tr>
              </thead>
              <tbody>
                {transitData.map((row, i) => (
                  <tr key={i} className="border-t border-zinc-800">
                    <td className="px-4 py-3 text-zinc-200">
                      <span className="mr-2">{row.flag}</span>
                      {row.country}
                    </td>
                    <td className="px-4 py-3 text-zinc-400 font-mono text-xs">{row.air}</td>
                    <td className="px-4 py-3 text-zinc-400 font-mono text-xs">{row.sea}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CHAT TEASER */}
      <section className="border-t border-zinc-900">
        <div className="max-w-5xl mx-auto px-6 py-12 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-xs text-emerald-300">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            {t.chat.poweredBy}
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold mb-2">
            {t.chat.heading}
          </h2>
          <p className="text-zinc-400 text-sm mb-6">
            {t.chat.welcome.split(".")[0]}.
          </p>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-chat"))}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            {t.hero.ctaPrimary}
          </button>
        </div>
      </section>

      {/* Floating widget — opens via event from any CTA */}
      <FloatingChat whatsappLink={business.whatsappLink} whatsappPhone={business.phone} />

      {/* FOOTER */}
      <footer className="border-t border-zinc-900">
        <div className="max-w-5xl mx-auto px-6 py-10 space-y-4">
          <p className="text-xs text-zinc-500 italic leading-relaxed max-w-3xl">
            {t.footer.disclaimer}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 pt-4 border-t border-zinc-900">
            <p>
              {t.footer.builtBy}{" "}
              <a
                href="https://jehovander.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-300 hover:text-violet-300 transition-colors"
              >
                Jehovander Delgado
              </a>
            </p>
            <p>
              {business.instagram} · {business.phone}
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
