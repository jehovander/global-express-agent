"use client";

import { MessageCircle } from "lucide-react";
import { useLang } from "@/lib/i18n";

interface Props {
  whatsappLink: string;
  variant?: "floating" | "inline" | "compact";
  initialMessage?: string;
}

export default function WhatsAppButton({
  whatsappLink,
  variant = "inline",
  initialMessage,
}: Props) {
  const { t } = useLang();

  const finalLink = initialMessage
    ? `${whatsappLink}${whatsappLink.includes("?") ? "&" : "?"}text=${encodeURIComponent(initialMessage)}`
    : whatsappLink;

  if (variant === "floating") {
    return (
      <a
        href={finalLink}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-30 inline-flex items-center gap-2 px-4 py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold rounded-full shadow-lg shadow-emerald-500/30 transition-colors"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">{t.whatsapp.cta}</span>
      </a>
    );
  }

  if (variant === "compact") {
    return (
      <a
        href={finalLink}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg transition-colors"
      >
        <MessageCircle className="w-3.5 h-3.5" />
        <span>{t.whatsapp.cta}</span>
      </a>
    );
  }

  return (
    <a
      href={finalLink}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-200 border border-emerald-500/30 rounded-lg font-medium text-sm transition-colors"
    >
      <MessageCircle className="w-4 h-4" />
      {t.whatsapp.cta}
    </a>
  );
}
