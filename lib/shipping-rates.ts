/**
 * Reference shipping rates and transit times for USA → LatAm courier.
 * Values are MARKET TYPICAL ranges from competitor research, not contracted rates.
 * Always shown to clients with a "estimate-only, varies by route" disclaimer.
 */

import type { Quotation, QuotationInput, ShippingService } from "./types";

export const RATE_CARD = {
  air: {
    perLbLow: 3.5,
    perLbHigh: 7.0,
    typical: 4.99,
    minimumUsd: 25,
  },
  sea: {
    perFt3Low: 14,
    perFt3High: 48,
    typical: 40,
    perLbAltLow: 1.5,
    perLbAltHigh: 2.5,
    minimumUsd: 60,
  },
  locker: {
    setupUsd: 0,
    handlingPerPackageLow: 2,
    handlingPerPackageHigh: 5,
    /** Locker still uses air rates for the actual shipping leg */
  },
  ground: {
    perLbLow: 0.8,
    perLbHigh: 2.0,
    minimumUsd: 15,
  },
  documents: {
    flatLow: 35,
    flatHigh: 90,
    typical: 55,
  },
} as const;

interface TransitDays {
  low: number;
  high: number;
}

export const TRANSIT_DAYS_FROM_MIAMI: Record<
  string,
  Partial<Record<ShippingService, TransitDays>>
> = {
  Venezuela: {
    air: { low: 7, high: 14 },
    sea: { low: 21, high: 35 },
  },
  Colombia: {
    air: { low: 2, high: 9 },
    sea: { low: 21, high: 28 },
  },
  Mexico: {
    air: { low: 3, high: 7 },
    sea: { low: 14, high: 28 },
  },
  Peru: {
    air: { low: 5, high: 10 },
    sea: { low: 28, high: 35 },
  },
  Ecuador: {
    air: { low: 5, high: 10 },
    sea: { low: 21, high: 28 },
  },
  Chile: {
    air: { low: 7, high: 12 },
    sea: { low: 28, high: 42 },
  },
  Argentina: {
    air: { low: 7, high: 14 },
    sea: { low: 35, high: 49 },
  },
};

export const PROHIBITED_ITEMS = [
  "Armas, municiones y partes de armas (incluye airsoft)",
  "Drones de cualquier tipo",
  "Equipos de minería de criptomonedas (ASICs, GPUs dedicadas)",
  "Documentos de identidad (cédulas, pasaportes, licencias)",
  "Medicamentos controlados o sin receta",
  "Líquidos inflamables y baterías de litio sueltas",
  "Productos de origen animal y plantas vivas",
  "Alimentos perecederos, refrigerados o congelados",
  "Joyería de alto valor sin declaración",
  "Cosméticos y perfumes (restringidos en algunos países)",
];

export const PAYMENT_METHODS = [
  "Zelle (más rápido para clientes en USA)",
  "Tarjeta de crédito/débito (Visa, MasterCard)",
  "Transferencia bancaria ACH",
  "Binance Pay / USDT (especial para clientes en VE)",
  "PayPal",
  "Pago en oficina (USD o moneda local)",
];

export const EXTRA_SERVICES = [
  { name: "Consolidación de paquetes", costRange: "Gratis – $8" },
  { name: "Foto del paquete recibido", costRange: "Gratis – $2" },
  { name: "Compra asistida (si no tienes tarjeta US)", costRange: "5–10% del valor" },
  { name: "Seguro de mercancía", costRange: "3–5% del valor declarado" },
  { name: "Almacenaje extendido (>30 días)", costRange: "$1–$3 por día" },
  { name: "Entrega a zonas remotas", costRange: "$5–$20 extra" },
];

export function calculateQuotation(input: QuotationInput): Quotation {
  const { serviceType, weightLb, volumeFt3, destinationCountry } = input;
  const notes: string[] = [];
  let estimateLowUsd = 0;
  let estimateHighUsd = 0;

  if (serviceType === "air") {
    const lb = weightLb ?? 0;
    const baseLow = lb * RATE_CARD.air.perLbLow;
    const baseHigh = lb * RATE_CARD.air.perLbHigh;
    estimateLowUsd = Math.max(baseLow, RATE_CARD.air.minimumUsd);
    estimateHighUsd = Math.max(baseHigh, RATE_CARD.air.minimumUsd);
    if (lb === 0) {
      notes.push("Para cotización exacta necesito el peso en libras.");
    } else if (lb < RATE_CARD.air.minimumUsd / RATE_CARD.air.perLbLow) {
      notes.push(`Aplica el envío mínimo de $${RATE_CARD.air.minimumUsd}.`);
    }
  } else if (serviceType === "sea") {
    if (volumeFt3 != null && volumeFt3 > 0) {
      estimateLowUsd = Math.max(
        volumeFt3 * RATE_CARD.sea.perFt3Low,
        RATE_CARD.sea.minimumUsd
      );
      estimateHighUsd = Math.max(
        volumeFt3 * RATE_CARD.sea.perFt3High,
        RATE_CARD.sea.minimumUsd
      );
    } else if (weightLb != null && weightLb > 0) {
      estimateLowUsd = Math.max(
        weightLb * RATE_CARD.sea.perLbAltLow,
        RATE_CARD.sea.minimumUsd
      );
      estimateHighUsd = Math.max(
        weightLb * RATE_CARD.sea.perLbAltHigh,
        RATE_CARD.sea.minimumUsd
      );
    } else {
      notes.push("Para marítimo necesito volumen (ft³) o peso (lb).");
    }
  } else if (serviceType === "ground") {
    const lb = weightLb ?? 0;
    estimateLowUsd = Math.max(lb * RATE_CARD.ground.perLbLow, RATE_CARD.ground.minimumUsd);
    estimateHighUsd = Math.max(lb * RATE_CARD.ground.perLbHigh, RATE_CARD.ground.minimumUsd);
  } else if (serviceType === "documents") {
    estimateLowUsd = RATE_CARD.documents.flatLow;
    estimateHighUsd = RATE_CARD.documents.flatHigh;
  } else if (serviceType === "locker") {
    const lb = weightLb ?? 0;
    const handling = RATE_CARD.locker.handlingPerPackageHigh;
    const airBase = Math.max(
      lb * RATE_CARD.air.perLbLow + handling,
      RATE_CARD.air.minimumUsd
    );
    const airHigh = Math.max(
      lb * RATE_CARD.air.perLbHigh + handling,
      RATE_CARD.air.minimumUsd
    );
    estimateLowUsd = airBase;
    estimateHighUsd = airHigh;
    notes.push("Casillero usa tarifa aérea + handling por paquete.");
    notes.push("Apertura de casillero gratis. 30 días de almacenaje sin costo.");
  }

  const transit =
    TRANSIT_DAYS_FROM_MIAMI[destinationCountry]?.[serviceType] ?? {
      low: 5,
      high: 14,
    };

  notes.push(
    "Valores estimados. El precio final depende de peso volumétrico, aduana e impuestos del país destino."
  );

  return {
    serviceType,
    weightLb,
    volumeFt3,
    destinationCountry,
    estimateLowUsd: Math.round(estimateLowUsd * 100) / 100,
    estimateHighUsd: Math.round(estimateHighUsd * 100) / 100,
    transitDaysLow: transit.low,
    transitDaysHigh: transit.high,
    notes,
  };
}
