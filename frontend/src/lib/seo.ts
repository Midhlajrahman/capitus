import type { Metadata } from "next";
import { getPageSeo } from "./cms";
import { publicMediaUrl } from "./media";
import { site } from "./site";

/** Share preview image: the page's own, or the Capitus default so no shared link ever appears without a picture. */
export function shareImages(image: { url: string; width?: number | null; height?: number | null } | null | undefined, alt: string) {
  if (!image) return [{ url: site.shareImage, alt: site.name, width: 1200, height: 630 }];
  const size = image.width && image.height ? { width: image.width, height: image.height } : {};
  return [{ url: publicMediaUrl(image.url), alt, ...size }];
}

/**
 * The fixed pages. Their titles and descriptions are edited in Django admin (Page SEO); the text here is used only
 * if the backend is unreachable. Keys match `PageSeo.Page` in backend/content/models.py.
 */
const PAGES = {
  home: {
    path: "/",
    title: "CA, ACCA & CMA Coaching Institute in Calicut | Capitus",
    description:
      "ISO 9001:2015 certified Capitus Global Business School offers CA, ACCA, CMA USA & CMA India coaching and short-term accounting courses in Calicut. Enroll now.",
  },
  about: {
    path: "/about",
    title: "About Capitus | Accounting Institute in Calicut, Kerala",
    description:
      "Capitus Global Business School is an ISO 9001:2015 certified institute in Calicut offering CA, ACCA, CMA USA, CMA India and short-term accounting courses.",
  },
  "courses-professional": {
    path: "/courses/professional",
    title: "CA, ACCA & CMA Professional Courses in Calicut | Capitus",
    description:
      "Professional accounting courses at Capitus Global Business School, Calicut: coaching for globally recognised qualifications.",
  },
  "courses-short-term": {
    path: "/courses/short-term",
    title: "Short-Term Accounting Courses in Calicut | Capitus",
    description: "Short-term, job-oriented accounting and office skill courses at Capitus Global Business School, Calicut.",
  },
  blog: {
    path: "/blog",
    title: "Career Guides for CA, ACCA & CMA Students | Capitus",
    description:
      "Career guides and course advice from Capitus Global Business School for CA, ACCA, CMA USA and CMA India aspirants.",
  },
  gallery: {
    path: "/gallery",
    title: `Campus Life — Photo Gallery | ${site.name}`,
    description:
      "Photos of classrooms, mentoring sessions, events and student life at Capitus Global Business School in Calicut, Kerala.",
  },
  placements: {
    path: "/placements",
    title: "Placements: Capitus Students Placed | Capitus",
    description:
      "Meet Capitus students who were placed and started their training after CA, ACCA and CMA coaching at Capitus Global Business School, Calicut.",
  },
  contact: {
    path: "/contact",
    title: `Contact Us | ${site.name}`,
    description:
      "Contact Capitus Global Business School, Calicut: call, WhatsApp or email us, or visit our campus at Stadium Junction, Kozhikode.",
  },
} as const;
export type PageKey = keyof typeof PAGES;

/** Metadata of a fixed page: `export const generateMetadata = () => pageMetadata("about");` */
export async function pageMetadata(page: PageKey): Promise<Metadata> {
  const all = await getPageSeo();
  const seo = all.find((p) => p.page === page);
  const { path, ...builtIn } = PAGES[page];
  const title = seo?.title?.trim() || builtIn.title;
  const description = seo?.description?.trim() || builtIn.description;
  // a page without its own share image uses the home page's
  const image = seo?.image ?? all.find((p) => p.page === "home")?.image;

  return {
    title: { absolute: title }, // used exactly as written in the admin
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: site.name,
      title,
      description,
      url: path,
      images: shareImages(image, title),
    },
  };
}
