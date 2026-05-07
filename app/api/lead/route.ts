import { NextRequest, NextResponse } from "next/server";
import type { ApiError, Lead } from "@/lib/types";

export const runtime = "nodejs";

/**
 * Lead capture endpoint.
 *
 * Currently logs leads server-side. To productionize:
 * - Plug Supabase / Postgres / Airtable
 * - Forward to a webhook (Make.com, Zapier)
 * - Send notification to business WhatsApp/email
 *
 * For the demo we just log and respond OK. The chat history shows the lead
 * was "captured" so the demo feels real to the visitor.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<Lead>;
    const { name, email, whatsapp, intent, destinationCountry } = body;

    if (!name || !email) {
      return errorResponse("Validation", "name and email are required", 400);
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return errorResponse("Validation", "invalid email format", 400);
    }

    const lead: Lead = {
      name: name.trim().slice(0, 120),
      email: email.trim().toLowerCase().slice(0, 200),
      whatsapp: whatsapp?.trim().slice(0, 40),
      intent: intent?.trim().slice(0, 200),
      destinationCountry: destinationCountry?.trim().slice(0, 60),
      notes: body.notes?.trim().slice(0, 500),
    };

    // Replace with real persistence (Supabase, Airtable, webhook, etc.)
    console.log("[lead]", JSON.stringify(lead));

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown";
    console.error("[/api/lead] error:", message);
    return errorResponse("Server error", message, 500);
  }
}

function errorResponse(error: string, detail: string, status: number) {
  const payload: ApiError = { error, detail };
  return NextResponse.json(payload, { status });
}
