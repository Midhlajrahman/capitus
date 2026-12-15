import type { BlogPostDetail, CourseDetail } from "./cms";
import { publicMediaUrl } from "./media";
import { site, type Contact } from "./site";

/** Serialise JSON-LD safely: escape `<` so content can never close the script tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function organizationJsonLd(contact: Contact) {
  return {
    "@context": "https://schema.org",
    "@type": ["EducationalOrganization", "LocalBusiness"],
    "@id": `${site.url}/#organization`,
    name: site.name,
    url: site.url,
    description: site.description,
    telephone: contact.phone.tel,
    email: contact.email,
    logo: `${site.url}/brand/capitus-logo.png`,
    image: `${site.url}${site.shareImage}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.address.street,
      addressLocality: contact.address.locality,
      addressRegion: contact.address.region,
      postalCode: contact.address.postalCode,
      addressCountry: contact.address.country,
    },
    ...(site.geo.latitude !== null && site.geo.longitude !== null
      ? { geo: { "@type": "GeoCoordinates", latitude: site.geo.latitude, longitude: site.geo.longitude } }
      : {}),
    areaServed: ["Kozhikode", "Kerala"],
    ...(contact.social.length ? { sameAs: contact.social.map((s) => s.url) } : {}),
    // openingHoursSpecification: not sent; the opening hours in Site settings are free text.
    // No aggregateRating/review: never add unverified ratings.
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    url: site.url,
    name: site.name,
    publisher: { "@id": `${site.url}/#organization` },
    inLanguage: "en-IN",
  };
}

/** FAQPage for the given questions (must be the ones shown on the page). */
export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** Course (schema.org) for a course page. Only facts entered in the admin are included. */
export function courseJsonLd(c: CourseDetail) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: c.title,
    description: c.seoDescription || c.summary,
    url: `${site.url}/courses/${c.slug}`,
    inLanguage: "en-IN",
    provider: { "@type": "EducationalOrganization", "@id": `${site.url}/#organization`, name: site.name, url: site.url },
    ...(c.photo.src ? { image: publicMediaUrl(c.photo.src) } : {}),
    ...(c.modules.length ? { syllabusSections: c.modules.map((m) => ({ "@type": "Syllabus", name: m.title, ...(m.description ? { description: m.description } : {}) })) } : {}),
  };
}

/** BlogPosting (schema.org) for an article page. Published by the organisation; no invented author. */
export function blogPostingJsonLd(p: BlogPostDetail) {
  const url = `${site.url}/blog/${p.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    description: p.seoDescription || p.excerpt,
    url,
    mainEntityOfPage: url,
    inLanguage: "en-IN",
    datePublished: p.publishedAt,
    ...(p.updatedAt ? { dateModified: p.updatedAt } : {}),
    ...(p.image ? { image: publicMediaUrl(p.image.src) } : {}),
    articleSection: p.topic,
    author: { "@type": "Organization", "@id": `${site.url}/#organization`, name: site.name, url: site.url },
    publisher: { "@id": `${site.url}/#organization` },
  };
}

/** BreadcrumbList for inner pages. `path` is site-relative ("/about"); Home is added automatically. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  const all = [{ name: "Home", path: "/" }, ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${site.url}${it.path === "/" ? "" : it.path}`,
    })),
  };
}
