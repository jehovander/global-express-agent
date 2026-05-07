/**
 * Business configuration loaded from environment variables.
 * Server-only — never imported into client components directly.
 *
 * Public placeholders live in .env.example; production values
 * (real client name, phone, etc.) live in Vercel env vars.
 */

export interface BusinessConfig {
  name: string;
  tagline: string;
  phone: string;
  whatsappLink: string;
  instagram: string;
  originCity: string;
  website: string;
  email?: string;
}

export function getBusinessConfig(): BusinessConfig {
  const phone = process.env.BUSINESS_PHONE ?? "+1 (XXX) XXX-XXXX";
  const whatsappLink =
    process.env.BUSINESS_WHATSAPP_LINK ??
    `https://wa.me/${phone.replace(/[^0-9]/g, "")}`;

  return {
    name: process.env.BUSINESS_NAME ?? "Express Logistics International",
    tagline:
      process.env.BUSINESS_TAGLINE ??
      "Envíos USA → LatAm rápidos y seguros",
    phone,
    whatsappLink,
    instagram: process.env.BUSINESS_INSTAGRAM ?? "@yourbusiness",
    originCity: process.env.BUSINESS_ORIGIN_CITY ?? "Miami, FL",
    website: process.env.BUSINESS_WEBSITE ?? "",
    email: process.env.BUSINESS_EMAIL,
  };
}

/**
 * Public-safe subset for client components.
 * Whitelist what the browser needs — never expose API keys here.
 */
export interface PublicBusinessConfig {
  name: string;
  tagline: string;
  whatsappLink: string;
  phone: string;
  instagram: string;
  originCity: string;
}

export function toPublicConfig(c: BusinessConfig): PublicBusinessConfig {
  return {
    name: c.name,
    tagline: c.tagline,
    whatsappLink: c.whatsappLink,
    phone: c.phone,
    instagram: c.instagram,
    originCity: c.originCity,
  };
}
