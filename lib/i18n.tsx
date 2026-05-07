"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Language = "en" | "es";

const STORAGE_KEY = "gex-agent-lang";

type Dictionary = {
  meta: {
    title: string;
    description: string;
  };
  hero: {
    badge: string;
    titleA: string;
    titleB: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  services: {
    heading: string;
    subtitle: string;
    items: { title: string; desc: string; icon: string }[];
  };
  routes: {
    heading: string;
    subtitle: string;
  };
  chat: {
    heading: string;
    welcome: string;
    placeholder: string;
    send: string;
    typing: string;
    quickReplies: string[];
    leadFormTitle: string;
    leadFormSubtitle: string;
    nameLabel: string;
    emailLabel: string;
    whatsappLabel: string;
    submit: string;
    submitted: string;
    poweredBy: string;
  };
  whatsapp: {
    cta: string;
    handoffMessage: string;
  };
  footer: {
    rights: string;
    builtBy: string;
    disclaimer: string;
  };
  errors: {
    network: string;
    leadInvalid: string;
  };
};

const en: Dictionary = {
  meta: {
    title: "Global Express AI · Shipping Agent Demo",
    description:
      "AI-powered chatbot for international courier companies. Quotes, tracking, FAQ and lead capture in one widget.",
  },
  hero: {
    badge: "AI Shipping Agent · Live Demo",
    titleA: "Your courier's AI assistant",
    titleB: "answering 24/7 in Spanish & English",
    description:
      "Quotes in seconds. Smart lead capture. Bilingual conversations. Hand-off to your real WhatsApp when needed. Built to convert curious visitors into qualified leads.",
    ctaPrimary: "Try the agent",
    ctaSecondary: "View source",
  },
  services: {
    heading: "Services it knows",
    subtitle: "Pre-loaded with the 5 typical lines of a USA → LatAm courier",
    items: [
      {
        title: "Air freight",
        desc: "$3.50–$7.00/lb · 2–14 days transit",
        icon: "plane",
      },
      {
        title: "Sea freight",
        desc: "$14–$48/ft³ · 3–7 weeks transit",
        icon: "ship",
      },
      {
        title: "Personal locker",
        desc: "Free signup · Amazon → LatAm consolidation",
        icon: "box",
      },
      {
        title: "Ground freight",
        desc: "Within USA · $0.80–$2.00/lb",
        icon: "truck",
      },
      {
        title: "Express documents",
        desc: "$35–$90 flat · 1–3 business days",
        icon: "mail",
      },
    ],
  },
  routes: {
    heading: "Routes it covers",
    subtitle: "Transit days from Miami",
  },
  chat: {
    heading: "Chat with the agent",
    welcome:
      "Hi! 👋 I'm the AI assistant. I can quote shipments, walk you through opening a locker, or hand you off to a real human on WhatsApp. What would you like?",
    placeholder: "Type your message…",
    send: "Send",
    typing: "Agent is typing…",
    quickReplies: [
      "Quote a shipment",
      "Open a locker",
      "Track my package",
      "Payment methods",
      "What can I ship?",
      "Talk to a human",
    ],
    leadFormTitle: "Almost there!",
    leadFormSubtitle:
      "Drop your contact and our team will follow up with the formal quote.",
    nameLabel: "Name",
    emailLabel: "Email",
    whatsappLabel: "WhatsApp (with country code)",
    submit: "Send",
    submitted: "Got it! We'll reach out shortly. 📩",
    poweredBy: "Powered by Groq + Llama 3.3",
  },
  whatsapp: {
    cta: "Talk on WhatsApp",
    handoffMessage:
      "I'll connect you to a real human via WhatsApp — they have full access to live tracking and exact quotes.",
  },
  footer: {
    rights: "All rights reserved",
    builtBy: "Built by",
    disclaimer:
      "Demo agent. Rates and times shown are market typical, not contracted. Confirm with the team before shipping.",
  },
  errors: {
    network: "Connection issue. Please try again or message us on WhatsApp.",
    leadInvalid: "Please fill name and email at minimum.",
  },
};

const es: Dictionary = {
  meta: {
    title: "Global Express AI · Demo de Agente de Envíos",
    description:
      "Chatbot con IA para empresas de courier internacional. Cotiza, rastrea, responde FAQ y captura leads en un solo widget.",
  },
  hero: {
    badge: "Agente IA de Envíos · Demo Live",
    titleA: "El asistente IA de tu courier",
    titleB: "atendiendo 24/7 en español e inglés",
    description:
      "Cotizaciones en segundos. Captura inteligente de leads. Conversaciones bilingües. Handoff a tu WhatsApp real cuando hace falta. Diseñado para convertir curiosos en clientes calificados.",
    ctaPrimary: "Probar el agente",
    ctaSecondary: "Ver código",
  },
  services: {
    heading: "Servicios que maneja",
    subtitle: "Pre-configurado con las 5 líneas típicas de un courier USA → LatAm",
    items: [
      {
        title: "Envíos aéreos",
        desc: "$3.50–$7.00/lb · 2–14 días tránsito",
        icon: "plane",
      },
      {
        title: "Envíos marítimos",
        desc: "$14–$48/ft³ · 3–7 semanas tránsito",
        icon: "ship",
      },
      {
        title: "Casillero personal",
        desc: "Registro gratis · Consolidación Amazon → LatAm",
        icon: "box",
      },
      {
        title: "Carga terrestre",
        desc: "Dentro de USA · $0.80–$2.00/lb",
        icon: "truck",
      },
      {
        title: "Documentos express",
        desc: "$35–$90 flat · 1–3 días hábiles",
        icon: "mail",
      },
    ],
  },
  routes: {
    heading: "Rutas que cubre",
    subtitle: "Días de tránsito desde Miami",
  },
  chat: {
    heading: "Conversa con el agente",
    welcome:
      "¡Hola! 👋 Soy el asistente IA. Puedo cotizarte envíos, explicarte cómo abrir tu casillero o pasarte con un humano por WhatsApp. ¿Qué quieres hacer?",
    placeholder: "Escribe tu mensaje…",
    send: "Enviar",
    typing: "El agente está escribiendo…",
    quickReplies: [
      "Cotizar envío",
      "Abrir casillero",
      "Rastrear paquete",
      "Métodos de pago",
      "¿Qué puedo enviar?",
      "Hablar con un agente",
    ],
    leadFormTitle: "¡Falta poquito!",
    leadFormSubtitle:
      "Déjanos tu contacto y nuestro equipo te escribe con la cotización formal.",
    nameLabel: "Nombre",
    emailLabel: "Email",
    whatsappLabel: "WhatsApp (con código de país)",
    submit: "Enviar",
    submitted: "¡Listo! Te contactamos enseguida. 📩",
    poweredBy: "Potenciado por Groq + Llama 3.3",
  },
  whatsapp: {
    cta: "Hablar por WhatsApp",
    handoffMessage:
      "Te conecto con una persona real por WhatsApp — tienen acceso al tracking real y cotizaciones exactas.",
  },
  footer: {
    rights: "Todos los derechos reservados",
    builtBy: "Construido por",
    disclaimer:
      "Agente demo. Tarifas y tiempos mostrados son referenciales del mercado, no contratados. Confirma con el equipo antes de enviar.",
  },
  errors: {
    network: "Problema de conexión. Intenta de nuevo o escríbenos por WhatsApp.",
    leadInvalid: "Por favor completa al menos nombre y email.",
  },
};

const dictionaries: Record<Language, Dictionary> = { en, es };

interface LangContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggle: () => void;
  t: Dictionary;
}

const LangContext = createContext<LangContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("es");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "es") {
      setLangState(stored);
    } else if (typeof navigator !== "undefined" && navigator.language.startsWith("en")) {
      setLangState("en");
    }
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const toggle = useCallback(() => {
    setLang(lang === "en" ? "es" : "en");
  }, [lang, setLang]);

  const value = useMemo<LangContextValue>(
    () => ({ lang, setLang, toggle, t: dictionaries[lang] }),
    [lang, setLang, toggle]
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside LanguageProvider");
  return ctx;
}
