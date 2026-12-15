/**
 * Content from the Django backend, cached with Next.js "use cache".
 *  - Each section has a cache tag. When content is saved in Django admin, the backend POSTs that tag to
 *    /api/revalidate and the next visitor gets the fresh content (see app/api/revalidate/route.ts).
 *  - cacheLife("content") (next.config.ts) is a safety net: content is re-checked hourly even without a webhook.
 *  - Live site: if the backend is down, every page keeps its last good version (see api.ts).
 *  - Sections show only what is entered in the admin: hero banners, gallery ("Life at Capitus"), reviews
 *    ("Voices of success"), Instagram reels, placements, the About page team and FAQs are each hidden while the admin has none active. No built-in
 *    sample content is shown in their place.
 *  - Page SEO: the built-in titles and descriptions (seo.ts) are used only if the backend is unreachable.
 *  - Blog: the backend is the only source (articles have their own pages); if it is unreachable the lists are
 *    empty and re-checked within minutes.
 *  - Courses: the backend is the only source. If it is unreachable the lists are empty and are re-checked
 *    within minutes (instead of hours), so the site recovers on its own.
 */
import { cacheLife, cacheTag } from "next/cache";
import { apiGet, type ApiImage } from "./api";
import { heroResults, slot, strengths, type Photo, type Testimonial } from "./content";
import { mediaPath } from "./media";
import { defaultContact, site, type Contact } from "./site";

/** Cache tags the backend may revalidate. Keep in sync with `revalidate_tags` on the Django models. */
export const CACHE_TAGS = ["settings", "hero", "brochure", "results", "seo", "courses", "gallery", "testimonials", "reels", "team", "placements", "faqs", "blog"] as const;
export type CacheTag = (typeof CACHE_TAGS)[number];

// ---------------------------------------------------------------- hero slides
export type HeroSlide = {
  id: number;
  badge: string;
  title: string;
  highlight: string;
  description: string;
  /** Desktop and tablet photo. */
  image: string | null;
  /** Phone photo (portrait), or null to use `image` on phones too. */
  mobileImage: string | null;
};

type HeroResponse = {
  id: number;
  badge: string;
  title: string;
  highlight: string;
  description: string;
  background_image: ApiImage;
  mobile_image: ApiImage;
}[];

/** Active hero slides from Django admin, in display order. */
export async function getHeroSlides(): Promise<HeroSlide[]> {
  "use cache";
  cacheTag("hero");
  cacheLife("content");

  const data = await apiGet<HeroResponse>("hero/");
  if (!Array.isArray(data)) {
    cacheLife("minutes"); // backend unreachable: check again soon
    return [];
  }
  const slides = data
    .filter((s) => s.title?.trim())
    .map((s) => ({
      id: s.id,
      badge: s.badge?.trim() ?? "",
      title: s.title.trim(),
      highlight: s.highlight?.trim() ?? "",
      description: s.description?.trim() ?? "",
      image: s.background_image?.url ? mediaPath(s.background_image.url) : null,
      mobileImage: s.mobile_image?.url ? mediaPath(s.mobile_image.url) : null,
    }));
  return slides;
}

/** Active brochure URL from Django admin, with the current Capitus PDF as a fallback. */
export async function getBrochureUrl(): Promise<string> {
  "use cache";
  cacheTag("brochure");
  cacheLife("content");

  const data = await apiGet<{ url?: string | null }>("brochure/");
  return typeof data?.url === "string" && data.url.trim() ? mediaPath(data.url.trim()) : site.brochureUrl;
}

// ---------------------------------------------------------------- site settings (contact details, social links)
type SettingsResponse = {
  phone: string;
  whatsapp: string;
  whatsapp_message: string;
  email: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  short_address: string;
  map_url: string;
  opening_hours: string;
  instagram: string;
  facebook: string;
  linkedin: string;
  youtube: string;
};

/** Contact details from Django admin (Site settings); the built-in ones only if the backend has none or is unreachable. */
export async function getContact(): Promise<Contact> {
  "use cache";
  cacheTag("settings");
  cacheLife("content");

  const data = await apiGet<SettingsResponse>("settings/", { mayBeMissing: true });
  if (!data) {
    cacheLife("minutes"); // check again soon
    return defaultContact;
  }
  const digits = (v: string) => v.replace(/\D/g, "");
  const link = (v: string) => (/^https?:\/\//.test(text(v)) ? text(v) : "");
  return {
    phone: { display: text(data.phone), tel: `+${digits(data.phone)}` },
    whatsapp: { number: digits(data.whatsapp), message: text(data.whatsapp_message) },
    email: text(data.email),
    address: {
      street: text(data.address),
      locality: text(data.city),
      region: text(data.state),
      postalCode: text(data.postal_code),
      country: "IN",
      short: text(data.short_address),
    },
    mapUrl: link(data.map_url),
    openingHours: text(data.opening_hours),
    social: [
      { name: "Instagram", url: link(data.instagram) },
      { name: "Facebook", url: link(data.facebook) },
      { name: "LinkedIn", url: link(data.linkedin) },
      { name: "YouTube", url: link(data.youtube) },
    ].filter((s) => s.url),
  };
}

// ---------------------------------------------------------------- results (students, success rate)
export type Result = { value: string; suffix: string; label: string };

/** Key figures from Django admin (Results); the built-in ones are used only if the backend is unreachable. */
export async function getResults(): Promise<{ students: Result; success: Result }> {
  "use cache";
  cacheTag("results");
  cacheLife("content");

  const data = await apiGet<{ students: number; success_rate: number }>("results/");
  const [students, success] = heroResults;
  return {
    students: { ...students, value: String(data?.students || students.value) },
    success: { ...success, value: String(data?.success_rate || success.value) },
  };
}

/** Institute strengths with the current success rate in the text. */
export async function getStrengths() {
  const { success } = await getResults();
  const current = (text: string) => text.replaceAll("{successRate}", `${success.value}%`);
  return strengths.map((s) => ({ ...s, title: current(s.title), body: current(s.body) }));
}

// ---------------------------------------------------------------- SEO of the fixed pages
export type PageSeo = { page: string; title: string; description: string; image: ApiImage };

/** Title, description and share image of the fixed pages, from Django admin (Page SEO). Used by lib/seo.ts. */
export async function getPageSeo(): Promise<PageSeo[]> {
  "use cache";
  cacheTag("seo");

  const data = await apiGet<PageSeo[]>("seo/");
  if (!Array.isArray(data)) {
    cacheLife("minutes"); // backend unreachable: check again soon
    return [];
  }
  cacheLife("content");
  return data;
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
  cacheLife("content");

  const data = await apiGet<GalleryResponse>("gallery/");
  if (!Array.isArray(data)) {
    cacheLife("minutes"); // backend unreachable: check again soon
    return [];
  }
  const list: Photo[] = data
    .filter((g) => g.image?.url)
    .map((g) => ({
      id: g.id,
      src: mediaPath(g.image!.url),
      alt: g.image!.alt?.trim() || g.title,
      label: g.title?.trim() ?? "",
      width: g.image!.width ?? undefined,
      height: g.image!.height ?? undefined,
    }));
  return list;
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
  cacheLife("content");

  const data = await apiGet<TestimonialResponse>("testimonials/");
  if (!Array.isArray(data)) {
    cacheLife("minutes"); // backend unreachable: check again soon
    return [];
  }
  const list: Testimonial[] = data
    .filter((t) => t.name?.trim() && t.quote?.trim())
    .map((t) => ({
      name: t.name.trim(),
      designation: t.designation?.trim() || "Student",
      quote: t.quote.trim(),
      ...(t.title?.trim() ? { title: t.title.trim() } : {}),
      ...(t.rating ? { rating: t.rating } : {}),
      ...(t.photo ? { photo: mediaPath(t.photo) } : {}),
    }));
  return list;
}

// ---------------------------------------------------------------- Instagram reels
export type Reel = {
  id: number;
  /** The reel's Instagram link. */
  url: string;
  /** Post code, for the embedded player (instagram.com/reel/<shortcode>/embed/). */
  shortcode: string;
  caption: string;
  cover: { src: string; width: number | null; height: number | null } | null;
  /** False for reels with licensed music: Instagram blocks them on other sites, so the card opens Instagram. */
  playsHere: boolean;
};

type ReelResponse = { id: number; url: string; shortcode: string; caption: string; cover: ApiImage; plays_here?: boolean }[];

/** Active Instagram reels from Django admin (Instagram reels), in display order. */
export async function getReels(): Promise<Reel[]> {
  "use cache";
  cacheTag("reels");
  cacheLife("content");

  const data = await apiGet<ReelResponse>("reels/");
  if (!Array.isArray(data)) {
    cacheLife("minutes"); // backend unreachable: check again soon
    return [];
  }
  return data
    .filter((r) => /^[\w-]{5,40}$/.test(r.shortcode ?? "") && r.url?.startsWith("https://"))
    .map((r) => ({
      id: r.id,
      url: r.url,
      shortcode: r.shortcode,
      caption: text(r.caption),
      cover: r.cover?.url ? { src: mediaPath(r.cover.url), width: r.cover.width, height: r.cover.height } : null,
      playsHere: r.plays_here !== false,
    }));
}

// ---------------------------------------------------------------- team (About page)
export type TeamMember = {
  id: number;
  name: string;
  role: string;
  qualifications: string[];
  bio: string;
  photo: { src: string; width: number | null; height: number | null } | null;
  linkedin: string;
};

type TeamResponse = {
  id: number;
  name: string;
  role: string;
  qualifications: string[];
  bio: string;
  photo: ApiImage;
  linkedin: string;
}[];

/** Active team members from Django admin (Team), in display order. */
export async function getTeam(): Promise<TeamMember[]> {
  "use cache";
  cacheTag("team");
  cacheLife("content");

  const data = await apiGet<TeamResponse>("team/");
  if (!Array.isArray(data)) {
    cacheLife("minutes"); // backend unreachable: check again soon
    return [];
  }
  return data
    .filter((m) => text(m.name) && text(m.role))
    .map((m) => ({
      id: m.id,
      name: text(m.name),
      role: text(m.role),
      qualifications: (m.qualifications ?? []).map(text).filter(Boolean),
      bio: text(m.bio),
      photo: m.photo?.url ? { src: mediaPath(m.photo.url), width: m.photo.width, height: m.photo.height } : null,
      linkedin: /^https:\/\/([a-z]+\.)?linkedin\.com\//.test(text(m.linkedin)) ? text(m.linkedin) : "",
    }));
}

// ---------------------------------------------------------------- placements (home page, /placements)
export type Placement = {
  id: number;
  name: string;
  company: string;
  role: string;
  course: string;
  image: { src: string; width: number | null; height: number | null };
  /** The placement post on Instagram ("" = none: the card opens the poster on the site). */
  link: string;
};

type PlacementResponse = {
  id: number;
  student_name: string;
  company: string;
  role: string;
  course: string;
  image: ApiImage;
  link: string;
}[];

/** Active placements from Django admin (Placements), in display order. */
export async function getPlacements(): Promise<Placement[]> {
  "use cache";
  cacheTag("placements");
  cacheLife("content");

  const data = await apiGet<PlacementResponse>("placements/");
  if (!Array.isArray(data)) {
    cacheLife("minutes"); // backend unreachable: check again soon
    return [];
  }
  return data
    .filter((p) => p.image?.url && text(p.student_name))
    .map((p) => ({
      id: p.id,
      name: text(p.student_name),
      company: text(p.company),
      role: text(p.role),
      course: text(p.course),
      image: { src: mediaPath(p.image!.url), width: p.image!.width ?? null, height: p.image!.height ?? null },
      link: text(p.link).startsWith("https://www.instagram.com/") ? text(p.link) : "",
    }));
}

// ---------------------------------------------------------------- FAQs
export type Faq = { q: string; a: string };

/** Active site-wide FAQs from Django admin (FAQs), in display order. */
export async function getFaqs(): Promise<Faq[]> {
  "use cache";
  cacheTag("faqs");
  cacheLife("content");

  const data = await apiGet<{ id: number; question: string; answer: string }[]>("faqs/");
  if (!Array.isArray(data)) {
    cacheLife("minutes"); // backend unreachable: check again soon
    return [];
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
      ? { src: mediaPath(p.image.url), alt: text(p.image.alt) || title, width: p.image.width, height: p.image.height }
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
  cacheLife("content");
  return data.filter((p) => text(p.title) && p.slug).map(toBlogPost);
}

/** One active blog post with its article, or null if it does not exist. */
export async function getBlogPost(slug: string): Promise<BlogPostDetail | null> {
  "use cache";
  cacheTag("blog");

  if (!/^[A-Za-z0-9_-]{1,120}$/.test(slug)) return null;
  const p = await apiGet<ApiBlogPostDetail>(`blog/${slug}/`, { mayBeMissing: true });
  if (!p || !text(p.title) || !text(p.body)) {
    cacheLife("minutes");
    return null;
  }
  cacheLife("content");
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
  /** Last edit, ISO date-time. */
  updatedAt: string;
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
  /** False while the page has almost no text: it stays on the site but out of Google (see MIN_COURSE_WORDS). */
  indexable: boolean;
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
  updated_at: string;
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
      ? { src: mediaPath(c.image.url), alt: text(c.image.alt) || title, label: shortTitle }
      : slot(shortTitle, `${title} at Capitus`),
    updatedAt: text(c.updated_at),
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
  cacheLife("content");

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

/** Pages with less course text than this rank badly and pull the whole site down, so Google is asked to skip them. */
const MIN_COURSE_WORDS = 60;

/** One active course with its detail-page content, or null if it does not exist. */
export async function getCourse(slug: string): Promise<CourseDetail | null> {
  "use cache";
  cacheTag("courses");

  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const c = await apiGet<ApiCourseDetail>(`courses/${slug}/`, { mayBeMissing: true });
  if (!c || !text(c.title)) {
    cacheLife("minutes");
    return null;
  }
  cacheLife("content");

  const course = {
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
  const words = [
    ...course.overview,
    ...course.why,
    course.eligibility,
    ...course.highlights,
    ...course.modules.flatMap((m) => [m.title, m.description]),
    ...course.faqs.flatMap((f) => [f.question, f.answer]),
  ]
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return { ...course, indexable: words >= MIN_COURSE_WORDS };
}
