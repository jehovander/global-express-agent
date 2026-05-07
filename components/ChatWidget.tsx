"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, User, Sparkles, MessageCircle } from "lucide-react";
import { useLang } from "@/lib/i18n";
import LeadForm from "./LeadForm";
import WhatsAppButton from "./WhatsAppButton";
import type { ChatMessage } from "@/lib/types";

interface Props {
  whatsappLink: string;
  whatsappPhone: string;
}

const HANDOFF_TRIGGERS = [
  "agente",
  "humano",
  "persona",
  "real",
  "no me sirve",
  "no entiendes",
  "agent",
  "human",
  "real person",
];

const LEAD_TRIGGERS = [
  "cotización formal",
  "envíame la cotización",
  "necesito una cotización",
  "déjame tu",
  "déjanos tu",
  "tus datos",
  "your details",
  "your information",
];

export default function ChatWidget({ whatsappLink, whatsappPhone }: Props) {
  const { t, lang } = useLang();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [showHandoff, setShowHandoff] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize welcome message — re-fires when language changes if no real conversation yet
  useEffect(() => {
    setMessages((prev) => {
      const hasUserMsg = prev.some((m) => m.role === "user");
      if (hasUserMsg) return prev;
      return [
        {
          role: "assistant",
          content: t.chat.welcome,
          createdAt: Date.now(),
        },
      ];
    });
  }, [t.chat.welcome]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isLoading, showLeadForm, showHandoff]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: text.trim(),
      createdAt: Date.now(),
    };

    const next = [...messages, userMessage];
    setMessages(next);
    setInput("");
    setIsLoading(true);

    // detect handoff intent BEFORE LLM call to feel snappy
    const lower = text.toLowerCase();
    if (HANDOFF_TRIGGERS.some((trigger) => lower.includes(trigger))) {
      setShowHandoff(true);
    }

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, lang }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const assistantContent: string = data.message?.content ?? "";
      setMessages((curr) => [
        ...curr,
        {
          role: "assistant",
          content: assistantContent,
          createdAt: Date.now(),
        },
      ]);

      // detect lead capture moment (assistant asked for contact info)
      const lowerAssistant = assistantContent.toLowerCase();
      if (LEAD_TRIGGERS.some((trigger) => lowerAssistant.includes(trigger))) {
        setShowLeadForm(true);
      }
    } catch {
      setMessages((curr) => [
        ...curr,
        {
          role: "assistant",
          content: t.errors.network,
          createdAt: Date.now(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="border border-zinc-800 rounded-2xl bg-zinc-900/40 overflow-hidden flex flex-col h-[640px] max-h-[80vh]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-zinc-800 bg-zinc-950/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-emerald-500 flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-100">{t.chat.heading}</p>
            <p className="text-xs text-zinc-500">{t.chat.poweredBy}</p>
          </div>
        </div>
        <WhatsAppButton whatsappLink={whatsappLink} variant="compact" />
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {messages.map((m, i) => (
          <Message key={i} message={m} />
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-zinc-500 text-sm">
            <span className="flex gap-1">
              <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" />
              <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:0.15s]" />
              <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:0.3s]" />
            </span>
            <span className="italic">{t.chat.typing}</span>
          </div>
        )}

        {showHandoff && (
          <div className="flex items-start gap-3 p-4 bg-emerald-500/5 border border-emerald-500/30 rounded-xl">
            <MessageCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-emerald-100 mb-3">
                {t.whatsapp.handoffMessage}
              </p>
              <WhatsAppButton whatsappLink={whatsappLink} />
              <p className="text-xs text-zinc-500 mt-2 font-mono">{whatsappPhone}</p>
            </div>
          </div>
        )}

        {showLeadForm && (
          <LeadForm />
        )}

        {/* Quick replies on first interaction */}
        {messages.length === 1 && !isLoading && (
          <div className="flex flex-wrap gap-2 pt-2">
            {t.chat.quickReplies.map((reply) => (
              <button
                key={reply}
                onClick={() => sendMessage(reply)}
                className="px-3 py-1.5 text-xs bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-full text-zinc-300 transition-colors"
              >
                {reply}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="px-4 py-3 border-t border-zinc-800 bg-zinc-950/60"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.chat.placeholder}
            className="flex-1 px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-full text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-2.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-full text-white transition-colors"
            aria-label={t.chat.send}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}

function Message({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
          isUser
            ? "bg-violet-500/20 text-violet-300"
            : "bg-gradient-to-br from-violet-500 to-emerald-500 text-white"
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
      </div>
      <div
        className={`flex-1 max-w-[85%] ${
          isUser ? "text-right" : ""
        }`}
      >
        <div
          className={`inline-block px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? "bg-violet-500/15 border border-violet-500/30 text-violet-50 rounded-tr-sm"
              : "bg-zinc-800/60 border border-zinc-700 text-zinc-100 rounded-tl-sm"
          }`}
        >
          {message.content}
        </div>
      </div>
    </div>
  );
}
