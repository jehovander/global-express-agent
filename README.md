# Global Express AI Agent · Shipping Chatbot

Bilingual (ES/EN) AI chatbot agent for international courier companies. Designed for the **USA → LatAm** courier vertical: air freight, sea freight, virtual locker, ground freight and express documents.

> Demo built as a working example of an AI shipping assistant. Drops into any courier's website and handles 80% of common pre-sales questions before handing off to a human via WhatsApp.

## What it does

- **24/7 conversational chat** with memory across the session
- **Instant rough quotes** — service type + weight + destination → estimate range with disclaimer
- **Service explainer** — knows the 5 typical services of a USA→LatAm courier
- **Smart lead capture** — only asks for contact AFTER giving value (per Aeropost / DHL chatbot best practices)
- **Handoff to WhatsApp** with one click when the user wants a real human or asks something the bot shouldn't answer
- **Bilingual ES ↔ EN** with persistent toggle and language-aware system prompt
- **Configurable per-business** via env vars (drop in any courier's name, phone, Instagram)

## Stack

- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS v4**
- **Groq** serving `llama-3.3-70b-versatile`
- Deploy: **Vercel** (Serverless)

I picked Groq because:

1. **Free tier** (14,400 requests/day) — enough for a demo to receive real visitor traffic
2. **Sub-second latency** — chatbots feel snappy or they don't feel real
3. **Provider-agnostic**: swap to Anthropic / OpenAI / Azure in `lib/groq-client.ts`

## Architecture

```
app/
├── api/
│   ├── chat/route.ts          # Main conversation endpoint
│   ├── lead/route.ts          # Captures lead form submissions
│   └── tracking/route.ts      # Simulated tracking (deterministic by code)
├── layout.tsx                 # Wraps app in <LanguageProvider>
└── page.tsx                   # Server component → reads env, renders PageContent

components/
├── PageContent.tsx            # Hero + services + routes + chat (client)
├── ChatWidget.tsx             # Chat container with messages, input, handoff
├── LeadForm.tsx               # Inline form triggered when bot asks for contact
├── WhatsAppButton.tsx         # CTA component (3 variants: floating/inline/compact)
└── LanguageToggle.tsx

lib/
├── business-config.ts         # Server-only env reader + public-safe subset
├── shipping-rates.ts          # Reference rate card + transit days table
├── system-prompt.ts           # Builds the LLM system prompt from business config
├── groq-client.ts             # Groq SDK wrapper
├── i18n.tsx                   # ES/EN dictionary + provider hook
└── types.ts                   # ChatMessage, Quotation, TrackingResult, Lead, Lang
```

## Run locally

```bash
npm install
cp .env.example .env.local      # add your GROK_API_KEY
npm run dev
```

Open <http://localhost:3000>.

> Groq blocks some IPs (e.g. Venezuela) without VPN. From Vercel production it works fine because requests originate in the US.

## Configuration

Every business detail lives in env vars. The repo ships with a generic placeholder; production deploys override per-tenant:

| Variable | Purpose |
|---|---|
| `GROK_API_KEY` | Groq API key (required) |
| `BUSINESS_NAME` | Shown in hero + system prompt |
| `BUSINESS_PHONE` | E.164-formatted phone (used for WhatsApp link if not provided) |
| `BUSINESS_WHATSAPP_LINK` | Direct `https://wa.me/...` URL |
| `BUSINESS_INSTAGRAM` | `@handle` shown in footer |
| `BUSINESS_ORIGIN_CITY` | Hub city (e.g. "Miami, FL") |
| `BUSINESS_TAGLINE` | One-line pitch (optional) |

Change any of these in Vercel → Settings → Environment Variables and redeploy.

## Conversation design

The system prompt enforces these rules (see `lib/system-prompt.ts`):

1. **Never invent rates** — always give ranges with the standard disclaimer about volumetric weight, customs and local taxes.
2. **Capture leads naturally** — never ask for name/email/WhatsApp at the start. Ask only after delivering value (a quote, a clear answer).
3. **Hand off cleanly** — if the user says "agent", "humano", "real person" or shows frustration → immediately surface the WhatsApp CTA with the business phone.
4. **Don't loop** — admit when something isn't supported and route to WhatsApp instead of repeating menus.
5. **Don't promise delivery dates** — give estimates and route final confirmation to the human team.

## What's intentionally simple

- **No DB.** Leads log to the server console. To productionize: pipe `/api/lead` into Supabase / Airtable / a Make.com webhook.
- **Tracking is simulated.** Deterministic from the input string so the same code always returns the same status (the demo feels real). Production would proxy the real carrier API.
- **No auth.** The chat is public-facing by design; only businesses configuring their own deploy need access to env vars.

## Roadmap if it goes to production

- Persist leads + conversation history (Supabase + RLS per business)
- Real carrier tracking integration (DHL / FedEx / 17Track)
- Embeddable JS widget (`<script src="https://demo.com/widget.js">`)
- Per-business custom rate card via admin panel
- Conversion analytics (visitor → lead → closed) via PostHog
- Migration to WhatsApp Cloud API / 360dialog when client volume justifies it

---

Built by [Jehovander Delgado](https://jehovander.vercel.app).
