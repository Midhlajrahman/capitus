/**
 * Content from the Django backend, cached with Next.js "use cache".
 *  - Each section has a cache tag. When content is saved in Django admin, the backend POSTs that tag to
 *    /api/revalidate and the next visitor gets the fresh content (see app/api/revalidate/route.ts).
 *  - cacheLife("hours") is a safety net: content is re-checked at least hourly even without a webhook.
 *  - Hero: if the backend is unreachable, the built-in default slide below is used.
 *  - Courses: the backend is the only source. If it is unreachable the lists are empty and are re-checked
 *    within minutes (instead of hours), so the site recovers on its own.
 */
import { cacheLife, cacheTag } from "next/cache";
import { apiGet, type ApiImage } from "./api";
import { slot, type Photo } from "./content";
import { site } from "./site";

/** Cache tags the backend may revalidate. Keep in sync with `revalidate_tags` on the Django models. */
export const CACHE_TAGS = ["hero", "courses"] as const;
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
