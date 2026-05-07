export type Lang = "en" | "es";

export type MessageRole = "user" | "assistant";

export interface ChatMessage {
  role: MessageRole;
  content: string;
  /** Optional structured payload (quotation, tracking, lead form trigger, etc.) */
  attachment?: MessageAttachment;
  createdAt: number;
}

export type MessageAttachment =
  | { type: "quotation"; data: Quotation }
  | { type: "tracking"; data: TrackingResult }
  | { type: "lead-prompt" }
  | { type: "whatsapp-handoff"; reason: string };

export interface QuotationInput {
  serviceType: ShippingService;
  weightLb?: number;
  volumeFt3?: number;
  destinationCountry: string;
  declaredValueUsd?: number;
}

export type ShippingService =
  | "air"
  | "sea"
  | "locker"
  | "ground"
  | "documents";

export interface Quotation {
  serviceType: ShippingService;
  weightLb?: number;
  volumeFt3?: number;
  destinationCountry: string;
  estimateLowUsd: number;
  estimateHighUsd: number;
  transitDaysLow: number;
  transitDaysHigh: number;
  notes: string[];
}

export interface TrackingResult {
  trackingNumber: string;
  status: TrackingStatus;
  location: string;
  estimatedDelivery?: string;
  events: TrackingEvent[];
  /** Always true for this demo — flagged in UI */
  simulated: boolean;
}

export type TrackingStatus =
  | "received"
  | "in-warehouse"
  | "in-transit"
  | "customs"
  | "out-for-delivery"
  | "delivered"
  | "exception";

export interface TrackingEvent {
  date: string;
  location: string;
  description: string;
}

export interface Lead {
  name: string;
  email: string;
  whatsapp?: string;
  intent?: string;
  destinationCountry?: string;
  notes?: string;
}

export interface ChatRequestBody {
  messages: ChatMessage[];
  lang: Lang;
}

export interface ChatResponseBody {
  message: ChatMessage;
}

export interface ApiError {
  error: string;
  detail?: string;
}
