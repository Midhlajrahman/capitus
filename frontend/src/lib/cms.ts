/**
 * Content from the Django backend, cached with Next.js "use cache".
 *  - Each section has a cache tag. When content is saved in Django admin, the backend POSTs that tag to
 *    /api/revalidate and the next visitor gets the fresh content (see app/api/revalidate/route.ts).
 *  - cacheLife("hours") is a safety net: content is re-checked at least hourly even without a webhook.
 *  - Hero: if the backend is unreachable, the built-in default slide below is used.
 *  - Gallery: if the backend is unreachable or has no photos yet, the built-in sample photos are shown.
 *  - Testimonials: likewise, the built-in capitus.in reviews (content.ts) are shown until the backend has some.
 *  - FAQs: the built-in questions (content.ts) are shown only if the backend is unreachable; with none active
 *    in the admin, the FAQ section is hidden.
 *  - Blog: the backend is the only source (articles have their own pages); if it is unreachable the lists are
 *    empty and re-checked within minutes.
 *  - Courses: the backend is the only source. If it is unreachable the lists are empty and are re-checked
 *    within minutes (instead of hours), so the site recovers on its own.
 */
import { cacheLife, cacheTag } from "next/cache";
import { apiGet, type ApiImage } from "./api";
import { faqs as builtInFaqs, photos, slot, testimonials as builtInTestimonials, type Photo, type Testimonial } from "./content";
import { site } from "./site";

/** Cache tags the backend may revalidate. Keep in sync with `revalidate_tags` on the Django models. */
export const CACHE_TAGS = ["hero", "brochure", "courses", "gallery", "testimonials", "faqs", "blog"] as const;
export type CacheTag = (typeof CACHE_TAGS)[number];

// ---------------------------------------------------------------- hero slides
export type HeroSlide = {
  id: number;
  badge: string;
  title: string;
  highlight: string;
  description: string;
  image: string | null;
};

type HeroResponse = {
  id: number;
  badge: string;
  title: string;
  highlight: string;
  description: string;
  background_image: ApiImage;
}[];

/** Used only if the backend is unreachable or has no active slides, so the page always has a hero. */
const heroFallback: HeroSlide[] = [
  {
    id: 0,
    badge: site.certification,
    title: "CA, ACCA & CMA Coaching Institute in",
    highlight: "Calicut, Kerala",
    description:
      "Capitus Global Business School offers expert coaching for CA, ACCA, CMA USA and CMA India, plus job-oriented short-term accounting courses for students and job seekers in Kozhikode.",
    image: site.heroBackground,
  },
];

/** Active hero slides from Django admin, in display order. */
export async function getHeroSlides(): Promise<HeroSlide[]> {
  "use cache";
  cacheTag("hero");
  cacheLife("hours");

  const data = await apiGet<HeroResponse>("hero/");
  if (!Array.isArray(data)) return heroFallback;
  const slides = data
    .filter((s) => s.title?.trim())
    .map((s) => ({
      id: s.id,
      badge: s.badge?.trim() ?? "",
      title: s.title.trim(),
      highlight: s.highlight?.trim() ?? "",
      description: s.description?.trim() ?? "",
      image: s.background_image?.url ?? null,
    }));
  return slides.length > 0 ? slides : heroFallback;
}

/** Active brochure URL from Django admin, with the current Capitus PDF as a fallback. */
export async function getBrochureUrl(): Promise<string> {
  "use cache";
  cacheTag("brochure");
  cacheLife("hours");

  const data = await apiGet<{ url?: string | null }>("brochure/");
  return typeof data?.url === "string" && data.url.trim() ? data.url : site.brochureUrl;
}

// ---------------------------------------------------------------- gallery ("Campus life")
type GalleryResponse = {
  id: number;
  title: string;
  image: (NonNullable<ApiImage> & { alt: string }) | null;
}[];

/** Active "Campus life" photos from Django admin (Gallery), in display order. */
export async function getGallery(): Promise<Photo[]> {
  "use cache";
  cacheTag("gallery");
  cacheLife("hours");

  const data = await apiGet<GalleryResponse>("gallery/");
  if (!Array.isArray(data)) {
    cacheLife("minutes"); // backend unreachable: check again soon
    return photos.gallery;
  }
  const list: Photo[] = data
    .filter((g) => g.image?.url)
    .map((g) => ({
      id: g.id,
      src: g.image!.url,
      alt: g.image!.alt?.trim() || g.title,
      label: g.title?.trim() ?? "",
      width: g.image!.width ?? undefined,
      height: g.image!.height ?? undefined,
    }));
  return list.length > 0 ? list : photos.gallery;
}

// ---------------------------------------------------------------- testimonials
type TestimonialResponse = {
  id: number;
  name: string;
  designation: string;
  title: string;
  quote: string;
  rating: number | null;
  photo: string | null;
}[];

/** Active student reviews from Django admin (Testimonials), in display order. */
export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheTag("testimonials");
  cacheLife("hours");

  const data = await apiGet<TestimonialResponse>("testimonials/");
  if (!Array.isArray(data)) {
    cacheLife("minutes"); // backend unreachable: check again soon
    return builtInTestimonials;
  }
  const list: Testimonial[] = data
    .filter((t) => t.name?.trim() && t.quote?.trim())
    .map((t) => ({
      name: t.name.trim(),
      designation: t.designation?.trim() || "Student",
      quote: t.quote.trim(),
      ...(t.title?.trim() ? { title: t.title.trim() } : {}),
      ...(t.rating ? { rating: t.rating } : {}),
      ...(t.photo ? { photo: t.photo } : {}),
    }));
  return list.length > 0 ? list : builtInTestimonials;
}

// ---------------------------------------------------------------- FAQs
export type Faq = { q: string; a: string };

/** Active site-wide FAQs from Django admin (FAQs), in display order. */
export async function getFaqs(): Promise<Faq[]> {
  "use cache";
  cacheTag("faqs");
  cacheLife("hours");

  const data = await apiGet<{ id: number; question: string; answer: string }[]>("faqs/");
  if (!Array.isArray(data)) {
    cacheLife("minutes"); // backend unreachable: check again soon
    return builtInFaqs;
  }
  return data
    .filter((f) => f.question?.trim() && f.answer?.trim())
    .map((f) => ({ q: f.question.trim(), a: f.answer.trim() }));
}

// ---------------------------------------------------------------- blog
export type BlogImage = { src: string; alt: string; width: number | null; height: number | null };

export type BlogPost = {
  id: number;
  slug: string;
  title: string;
  topic: string;
  excerpt: string;
  image: BlogImage | null;
  /** Date published, "YYYY-MM-DD". */
  publishedAt: string;
  /** Last edit, ISO date-time. */
  updatedAt: string;
};

export type BlogPostDetail = BlogPost & {
  /** The article as cleaned HTML from the admin editor (see components/blog/ArticleBody.tsx). */
  body: string;
  seoTitle: string;
  seoDescription: string;
};

type ApiBlogPost = {
  id: number;
  slug: string;
  title: string;
  topic: string;
  excerpt: string;
  image: (NonNullable<ApiImage> & { alt: string }) | null;
  published_at: string;
  updated_at: string;
};
type ApiBlogPostDetail = ApiBlogPost & { body: string; seo_title: string; seo_description: string };

function toBlogPost(p: ApiBlogPost): BlogPost {
  const title = text(p.title);
  return {
    id: p.id,
    slug: p.slug,
    title,
    topic: text(p.topic),
    excerpt: text(p.excerpt),
    image: p.image?.url
      ? { src: p.image.url, alt: text(p.image.alt) || title, width: p.image.width, height: p.image.height }
      : null,
    publishedAt: text(p.published_at),
    updatedAt: text(p.updated_at),
  };
}

/** Active blog posts from Django admin (Blog posts), newest first, without the article text. */
export async function getBlogPosts(): Promise<BlogPost[]> {
  "use cache";
  cacheTag("blog");

  const data = await apiGet<ApiBlogPost[]>("blog/");
  if (!Array.isArray(data)) {
    cacheLife("minutes"); // backend unreachable: try again soon
    return [];
  }
  cacheLife("hours");
  return data.filter((p) => text(p.title) && p.slug).map(toBlogPost);
}

/** One active blog post with its article, or null if it does not exist (or the backend is down). */
export async function getBlogPost(slug: string): Promise<BlogPostDetail | null> {
  "use cache";
  cacheTag("blog");

  if (!/^[A-Za-z0-9_-]{1,120}$/.test(slug)) return null;
  const p = await apiGet<ApiBlogPostDetail>(`blog/${slug}/`);
  if (!p || !text(p.title) || !text(p.body)) {
    cacheLife("minutes");
    return null;
  }
  cacheLife("hours");
  return { ...toBlogPost(p), body: p.body.trim(), seoTitle: text(p.seo_title), seoDescription: text(p.seo_description) };
}

/** "24 Sep 2026" for a "YYYY-MM-DD" date. */
export function formatDate(isoDate: string): string {
  const d = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

// ---------------------------------------------------------------- courses
export type CourseType = "professional" | "short_term";

/** Course types: their own listing pages (/courses/professional, /courses/short-term) and labels. */
export const courseTypes = {
  professional: {
    label: "Professional courses",
    href: "/courses/professional",
    blurb: "Coaching for globally recognised accounting qualifications.",
  },
  short_term: {
    label: "Short-term courses",
    href: "/courses/short-term",
    blurb: "Practical, job-oriented skill courses.",
  },
} as const satisfies Record<CourseType, { label: string; href: string; blurb: string }>;
export type CourseIcon = "book" | "calculator" | "chart" | "file" | "globe" | "briefcase";

export type Course = {
  id: number;
  type: CourseType;
  title: string;
  /** Short label for tags and menus ("ACCA"); falls back to the title. */
  shortTitle: string;
  slug: string;
  summary: string;
  /** Short-term filter group, or null. */
  category: string | null;
  icon: CourseIcon;
  /** Photo uploaded in the admin, or a labelled placeholder. */
  photo: Photo;
};

export type CourseDetail = Course & {
  /** "About this course" paragraphs. */
  overview: string[];
  /** "Why this course" section: heading and paragraphs (empty = hidden). */
  whyTitle: string;
  why: string[];
  duration: string;
  mode: string;
  awardingBody: string;
  eligibility: string;
  seoTitle: string;
  seoDescription: string;
  highlights: string[];
  modules: { title: string; description: string }[];
  faqs: { question: string; answer: string }[];
};

export type CourseCatalog = {
  professional: Course[];
  shortTerm: Course[];
  /** Short-term filter names, in display order (only those that have courses). */
  categories: string[];
};

type ApiCourse = {
  id: number;
  type: CourseType;
  title: string;
  short_title: string;
  slug: string;
  summary: string;
  category: { name: string; order: number } | null;
  icon: string;
  image: (NonNullable<ApiImage> & { alt: string }) | null;
};

type ApiCourseDetail = ApiCourse & {
  overview: string;
  why_title: string;
  why_text: string;
  duration: string;
  mode: string;
  awarding_body: string;
  eligibility: string;
  seo_title: string;
  seo_description: string;
  highlights: string[];
  modules: { title: string; description: string }[];
  faqs: { question: string; answer: string }[];
};

const ICONS: readonly string[] = ["book", "calculator", "chart", "file", "globe", "briefcase"];
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
/** Admin text with a blank line between paragraphs → list of paragraphs. */
const paragraphs = (v: unknown) =>
  text(v)
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);

function toCourse(c: ApiCourse): Course {
  const title = text(c.title);
  const shortTitle = text(c.short_title) || title;
  return {
    id: c.id,
    type: c.type,
    title,
    shortTitle,
    slug: c.slug,
    summary: text(c.summary),
    category: c.category?.name ?? null,
    icon: ICONS.includes(c.icon) ? (c.icon as CourseIcon) : "book",
    photo: c.image?.url
      ? { src: c.image.url, alt: text(c.image.alt) || title, label: shortTitle }
      : slot(shortTitle, `${title} at Capitus`),
  };
}

const emptyCatalog: CourseCatalog = { professional: [], shortTerm: [], categories: [] };

/** Active courses from Django admin, split by type, in display order. */
export async function getCourses(): Promise<CourseCatalog> {
  "use cache";
  cacheTag("courses");

  const data = await apiGet<ApiCourse[]>("courses/");
  if (!Array.isArray(data)) {
    cacheLife("minutes"); // backend unreachable: try again soon
    return emptyCatalog;
  }
  cacheLife("hours");

  const categoryOrder = new Map<string, number>();
  const list = data
    .filter((c) => text(c.title) && c.slug)
    .map((c) => {
      if (c.category) categoryOrder.set(c.category.name, c.category.order);
      return toCourse(c);
    });

  return {
    professional: list.filter((c) => c.type === "professional"),
    shortTerm: list.filter((c) => c.type === "short_term"),
    categories: [...categoryOrder].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0])).map(([name]) => name),
  };
}

/** One active course with its detail-page content, or null if it does not exist (or the backend is down). */
export async function getCourse(slug: string): Promise<CourseDetail | null> {
  "use cache";
  cacheTag("courses");

  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const c = await apiGet<ApiCourseDetail>(`courses/${slug}/`);
  if (!c || !text(c.title)) {
    cacheLife("minutes");
    return null;
  }
  cacheLife("hours");

  return {
    ...toCourse(c),
    overview: paragraphs(c.overview),
    whyTitle: text(c.why_title),
    why: paragraphs(c.why_text),
    duration: text(c.duration),
    mode: text(c.mode),
    awardingBody: text(c.awarding_body),
    eligibility: text(c.eligibility),
    seoTitle: text(c.seo_title),
    seoDescription: text(c.seo_description),
    highlights: (c.highlights ?? []).map(text).filter(Boolean),
    modules: (c.modules ?? []).filter((m) => text(m.title)).map((m) => ({ title: text(m.title), description: text(m.description) })),
    faqs: (c.faqs ?? [])
      .filter((f) => text(f.question) && text(f.answer))
      .map((f) => ({ question: text(f.question), answer: text(f.answer) })),
  };
}
