/**
 * Fixed facts about the business. The contact details (phone, WhatsApp, email, address, opening hours, social links)
 * are edited in Django admin → Site settings: see `Contact` below.
 */
export const site = {
  name: "Capitus Global Business School",
  shortName: "Capitus",
  // Canonical origin; set NEXT_PUBLIC_SITE_URL in .env (no trailing slash).
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  tagline: "CA, CMA & ACCA coaching in Calicut, Kerala",
  description:
    "Capitus Global Business School offers industry-focused coaching for CA, ACCA, CMA USA and CMA India, plus short-term accounting courses, in Calicut, Kerala.",

  geo: { latitude: null as number | null, longitude: null as number | null }, // [MAP_COORDINATES]

  /** Keeps Google Search Console access (same code as on capitus.in). Public by design. */
  googleSiteVerification: "DiELYPANPXje_5EWsF1xwAnYde1nJE9YIC0BS_t_MIo",
  /** Google Analytics 4, e.g. "G-XXXXXXXXXX". Empty = no analytics is loaded. */
  googleAnalyticsId: process.env.NEXT_PUBLIC_GA_ID ?? "",

  /** Share picture (WhatsApp, Facebook, LinkedIn) of pages without their own, 1200 × 630. */
  shareImage: "/images/share-default.png",

  // Certification shown in the hero. Keep a copy of the certificate on file.
  certification: "ISO 9001:2015 Certified",
  brochureUrl: "https://capitus.in/wp-content/uploads/2025/05/Capitus-Brochure-2025.pdf",
} as const;

/**
 * Contact details and social links, from Django admin (Site settings). Server components: `await getContact()`
 * (cms.ts). Client components: `useContact()` (ContactProvider.tsx).
 */
export type Contact = {
  phone: { display: string; tel: string };
  /** `number`: digits only, with country code. */
  whatsapp: { number: string; message: string };
  email: string;
  address: { street: string; locality: string; region: string; postalCode: string; country: string; short: string };
  /** Google Maps link ("" = none). */
  mapUrl: string;
  /** e.g. "Mon–Sat, 9:00 AM – 6:00 PM" ("" = not shown). */
  openingHours: string;
  social: { name: string; url: string }[];
};

/** Used only while the backend cannot be reached (or has no Site settings yet). Edit the real ones in the admin. */
export const defaultContact: Contact = {
  phone: { display: "+91 940-004-7567", tel: "+919400047567" },
  whatsapp: { number: "919400047567", message: "Hi Capitus, I'd like to know more about your courses." },
  email: "info@capitus.in",
  address: {
    street: "2nd Floor, Mashriq Complex, Stadium Junction, Opposite Rahmath Restaurant, Arayidathupalam",
    locality: "Kozhikode", // Calicut
    region: "Kerala",
    postalCode: "673004",
    country: "IN",
    short: "Stadium Junction, Kozhikode",
  },
  mapUrl: "",
  openingHours: "",
  social: [
    { name: "Instagram", url: "https://www.instagram.com/capitus_hub_/" },
    { name: "LinkedIn", url: "https://www.linkedin.com/company/capitus-the-knowledge-hub/" },
    { name: "YouTube", url: "https://www.youtube.com/channel/UC0j0rYOmikXIvRLNn5Xq1og" },
  ],
};

export function whatsappHref(contact: Contact, message: string = contact.whatsapp.message): string {
  return `https://wa.me/${contact.whatsapp.number}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export function fullAddress({ address: a }: Contact): string {
  const city = a.locality.toLowerCase() === "kozhikode" ? `${a.locality} (Calicut)` : a.locality;
  return `${a.street}, ${city}, ${a.region} ${a.postalCode}, India`;
}
