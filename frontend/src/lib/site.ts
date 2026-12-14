/**
 * Single source of truth for business identity (NAP) and links.
 * Every value in [BRACKETS] is a placeholder — see README "TODO before launch".
 * Keep these values IDENTICAL to the Google Business Profile.
 */
export const site = {
  name: "Capitus Global Business School",
  shortName: "Capitus",
  // Canonical origin; set NEXT_PUBLIC_SITE_URL in .env (no trailing slash).
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  tagline: "CA, CMA & ACCA coaching in Calicut, Kerala",
  description:
    "Capitus Global Business School offers industry-focused coaching for CA, ACCA, CMA USA and CMA India, plus short-term accounting courses, in Calicut, Kerala.",

  phone: {
    display: "+91 940-004-7567",
    tel: "+919400047567", // E.164
  },
  whatsapp: {
    number: "919400047567", // digits only, with country code (same as the main phone line, per the 2025 brochure)
    message: "Hi Capitus, I'd like to know more about your courses.",
  },
  email: "info@capitus.in",

  address: {
    street: "2nd Floor, Mashriq Complex, Stadium Junction, Opposite Rahmath Restaurant, Arayidathupalam",
    locality: "Kozhikode", // Calicut
    region: "Kerala",
    postalCode: "673004",
    country: "IN",
  },
  geo: { latitude: null as number | null, longitude: null as number | null }, // [MAP_COORDINATES]
  mapUrl: "[GOOGLE_MAPS_LINK]",
  openingHours: "[WORKING_HOURS]", // e.g. "Mon–Sat, 9:00 AM – 6:00 PM"

  /** Keeps Google Search Console access (same code as on capitus.in). Public by design. */
  googleSiteVerification: "DiELYPANPXje_5EWsF1xwAnYde1nJE9YIC0BS_t_MIo",
  /** Google Analytics 4, e.g. "G-XXXXXXXXXX". Empty = no analytics is loaded. */
  googleAnalyticsId: process.env.NEXT_PUBLIC_GA_ID ?? "",

  /** Share picture (WhatsApp, Facebook, LinkedIn) of pages without their own, 1200 × 630. */
  shareImage: "/images/share-default.png",

  // Certification shown in the hero. Keep a copy of the certificate on file.
  certification: "ISO 9001:2015 Certified",
  brochureUrl: "https://capitus.in/wp-content/uploads/2025/05/Capitus-Brochure-2025.pdf",

  // the profiles linked from capitus.in
  social: [
    { name: "Instagram", url: "https://www.instagram.com/capitus_hub_/" },
    { name: "LinkedIn", url: "https://www.linkedin.com/company/capitus-the-knowledge-hub/" },
    { name: "YouTube", url: "https://www.youtube.com/channel/UC0j0rYOmikXIvRLNn5Xq1og" },
  ] as { name: string; url: string }[],
} as const;

export function whatsappHref(message: string = site.whatsapp.message): string {
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(message)}`;
}

export function fullAddress(): string {
  const a = site.address;
  return `${a.street}, ${a.locality} (Calicut), ${a.region} ${a.postalCode}, India`;
}
