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
    number: "910000000000", // [WHATSAPP_NUMBER] digits only, with country code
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

  // Certification shown in the hero. Keep a copy of the certificate on file.
  certification: "ISO 9001:2015 Certified",
  // Overall student rating shown in the hero. Must match a real, checkable source (e.g. the Google
  // Business Profile rating) and be kept up to date. Set to null to hide. Not emitted as structured data.
  // capitus.in currently states "4.9/5 From 100+ Reviews" (no platform named) — confirm the source.
  rating: { value: 4.9, outOf: 5, reviews: "100+" } as { value: number; outOf: number; reviews?: string } | null,
  // [BROCHURE_PDF] place the file at public/brochure/capitus-brochure.pdf
  brochureUrl: "/brochure/capitus-brochure.pdf",
  // Optional full-bleed hero photo (wide, >= 2000px, e.g. classroom/campus). null = gradient background.
  heroBackground: "/images/hero-classroom.webp" as string | null, // SAMPLE (Unsplash, free licence): replace with a real Capitus photo

  social: [
    // { name: "Instagram", url: "https://instagram.com/..." },  [SOCIAL_LINKS]
  ] as { name: string; url: string }[],
} as const;

export function whatsappHref(message: string = site.whatsapp.message): string {
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(message)}`;
}

export function fullAddress(): string {
  const a = site.address;
  return `${a.street}, ${a.locality} (Calicut), ${a.region} ${a.postalCode}, India`;
}
