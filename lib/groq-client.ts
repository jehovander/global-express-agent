import Groq from "groq-sdk";
import { getBusinessConfig } from "./business-config";
import { buildSystemPrompt } from "./system-prompt";
import type { ChatMessage, Lang } from "./types";

const CHAT_MODEL = "llama-3.3-70b-versatile";

export async function chatCompletion(
  messages: ChatMessage[],
  lang: Lang
): Promise<string> {
  const apiKey = process.env.GROK_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing GROK_API_KEY env var. Add it to .env.local (Groq API key)."
    );
  }

  const business = getBusinessConfig();
  const systemPrompt = buildSystemPrompt(business, lang);

  const client = new Groq({ apiKey });

  // Trim history to last N exchanges to control context
  const trimmed = messages.slice(-12);

  const completion = await client.chat.completions.create({
    model: CHAT_MODEL,
    temperature: 0.6,
    max_tokens: 600,
    messages: [
      { role: "system", content: systemPrompt },
      ...trimmed.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    ],
  });

  return completion.choices[0]?.message?.content?.trim() ?? "";
}
