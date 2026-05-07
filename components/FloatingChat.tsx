"use client";

import { useEffect, useState } from "react";
import { MessageSquare, X } from "lucide-react";
import ChatWidget from "./ChatWidget";
import { useLang } from "@/lib/i18n";

interface Props {
  whatsappLink: string;
  whatsappPhone: string;
}

export default function FloatingChat({ whatsappLink, whatsappPhone }: Props) {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) setHasUnread(false);
  }, [open]);

  // Listen for global event so the hero CTA can open the chat too
  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("open-chat", handler);
    return () => window.removeEventListener("open-chat", handler);
  }, []);

  // Lock scroll when drawer open on mobile
  useEffect(() => {
    if (!mounted) return;
    if (open && window.innerWidth < 768) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, mounted]);

  if (!mounted) return null;

  return (
    <>
      {/* Floating button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close chat" : "Open chat"}
        className={`fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 group ${
          open ? "scale-90 opacity-90" : "scale-100"
        } transition-all duration-200`}
      >
        <span className="relative inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-violet-500 to-emerald-500 shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 transition-shadow">
          {open ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <MessageSquare className="w-6 h-6 text-white" />
          )}
          {hasUnread && !open && (
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full ring-2 ring-zinc-950">
              <span className="absolute inset-0 rounded-full bg-red-500 animate-ping" />
            </span>
          )}
        </span>
        <span
          className={`absolute right-full top-1/2 -translate-y-1/2 mr-3 px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 whitespace-nowrap pointer-events-none transition-opacity ${
            open || hasUnread ? "opacity-0" : "opacity-0 group-hover:opacity-100"
          }`}
        >
          {lang === "es" ? "¿Necesitas ayuda?" : "Need help?"}
        </span>
      </button>

      {/* Drawer / Modal */}
      {open && (
        <>
          {/* Backdrop on mobile */}
          <div
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:bg-transparent md:backdrop-blur-none md:pointer-events-none"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer */}
          <div
            className="fixed z-40 inset-x-0 bottom-0 md:inset-auto md:bottom-24 md:right-6 md:w-[420px] md:max-h-[680px] md:rounded-2xl overflow-hidden shadow-2xl shadow-black/50 animate-in"
            style={{ animation: "fadeInUp 200ms ease-out" }}
          >
            <ChatWidget whatsappLink={whatsappLink} whatsappPhone={whatsappPhone} />
          </div>
        </>
      )}

      <style jsx global>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </>
  );
}
