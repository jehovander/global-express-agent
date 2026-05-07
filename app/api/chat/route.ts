import { NextRequest, NextResponse } from "next/server";
import { chatCompletion } from "@/lib/groq-client";
import type { ApiError, ChatMessage, ChatRequestBody, Lang } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<ChatRequestBody>;
    const messages = body.messages ?? [];
    const lang: Lang = body.lang === "en" ? "en" : "es";

    if (!Array.isArray(messages) || messages.length === 0) {
      return errorResponse("Bad request", "messages array required", 400);
    }

    const last = messages[messages.length - 1];
    if (!last || typeof last.content !== "string" || last.content.trim().length === 0) {
      return errorResponse("Bad request", "Last message must have content", 400);
    }

    const response = await chatCompletion(messages, lang);

    const assistantMessage: ChatMessage = {
      role: "assistant",
      content: response,
      createdAt: Date.now(),
    };

    return NextResponse.json({ message: assistantMessage });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/chat] error:", message);
    return errorResponse("Chat failed", message, 500);
  }
}

function errorResponse(error: string, detail: string, status: number) {
  const payload: ApiError = { error, detail };
  return NextResponse.json(payload, { status });
}
