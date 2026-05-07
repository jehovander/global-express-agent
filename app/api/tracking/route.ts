import { NextRequest, NextResponse } from "next/server";
import type { ApiError, TrackingEvent, TrackingResult, TrackingStatus } from "@/lib/types";

export const runtime = "nodejs";

/**
 * Simulated tracking endpoint.
 *
 * Real systems would query the carrier's API (DHL, FedEx, USPS) or a
 * proprietary database. This demo deterministically generates a status
 * from the tracking number so users always see the same status for the
 * same code (feels real and predictable for the demo).
 */
const STATUS_FLOW: TrackingStatus[] = [
  "received",
  "in-warehouse",
  "in-transit",
  "customs",
  "out-for-delivery",
  "delivered",
];

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const trackingNumber = (url.searchParams.get("number") ?? "").trim();

  if (!trackingNumber || trackingNumber.length < 4) {
    return errorResponse("Validation", "tracking number must be at least 4 characters", 400);
  }

  const seed = hashCode(trackingNumber);
  const stage = STATUS_FLOW[seed % STATUS_FLOW.length];
  const events = buildEventHistory(stage, trackingNumber, seed);
  const location = events[events.length - 1]?.location ?? "Miami, FL";

  const result: TrackingResult = {
    trackingNumber: trackingNumber.toUpperCase(),
    status: stage,
    location,
    estimatedDelivery: estimateDelivery(stage, seed),
    events,
    simulated: true,
  };

  return NextResponse.json(result);
}

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function buildEventHistory(
  current: TrackingStatus,
  trackingNumber: string,
  seed: number
): TrackingEvent[] {
  const stages: { status: TrackingStatus; location: string; description: string }[] = [
    {
      status: "received",
      location: "Miami, FL · Warehouse",
      description: "Paquete recibido en almacén Miami",
    },
    {
      status: "in-warehouse",
      location: "Miami, FL · Consolidation",
      description: "Paquete consolidado, esperando despacho",
    },
    {
      status: "in-transit",
      location: "In transit · Air cargo",
      description: "Paquete en vuelo hacia destino",
    },
    {
      status: "customs",
      location: "Destination customs",
      description: "Paquete en proceso aduanero",
    },
    {
      status: "out-for-delivery",
      location: "Local courier",
      description: "Paquete en ruta para entrega final",
    },
    {
      status: "delivered",
      location: "Final destination",
      description: "Paquete entregado",
    },
  ];

  const currentIndex = stages.findIndex((s) => s.status === current);
  const visible = stages.slice(0, currentIndex + 1);

  const baseDate = Date.now() - (currentIndex + 1) * 24 * 60 * 60 * 1000;

  return visible.map((s, i) => ({
    date: new Date(baseDate + i * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    location: s.location,
    description: s.description,
  }));
}

function estimateDelivery(status: TrackingStatus, seed: number): string | undefined {
  if (status === "delivered") return undefined;
  const daysAhead = (seed % 5) + 2;
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return date.toISOString().slice(0, 10);
}

function errorResponse(error: string, detail: string, status: number) {
  const payload: ApiError = { error, detail };
  return NextResponse.json(payload, { status });
}
