import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

// Django backend (server-side env). Its /media/ images are optimised by next/image.
const apiBase = process.env.API_BASE_URL ? new URL(process.env.API_BASE_URL) : null;
const apiIsLocal = apiBase ? ["localhost", "127.0.0.1", "::1"].includes(apiBase.hostname) : false;

const LEGACY_BLOG_SLUGS = [
  "cma-usa-jobs-in-india-roles-skills-and-career-opportunities",
  "from-accounting-to-financial-analysis-career-paths-for-ca-cma-acca-aspirants",
  "cma-usa-the-best-decision-that-defines-your-career-path",
  "how-to-build-a-successful-global-accounting-career-with-the-best-professional-certificates",
  "best-professional-accounting-courses-after-plus-two-commerce-in-kerala",
  "top-7-skills-every-finance-professional-must-have",
  "cma-vs-acca-comparison-guide",
];

/**
 * Pages of the old capitus.in (WordPress) site → their page here, so Google rankings, bookmarks and links from other
 * websites keep working. "Best CMA institute" was the page for the US Certified Management Accountant course.
 */
const LEGACY_PAGES: Record<string, string> = {
  "/about-us": "/about",
  "/contact-us": "/contact",
  "/professional-courses": "/courses/professional",
  "/professional-courses/ca-course-in-calicut": "/courses/ca",
  "/professional-courses/acca-institute-in-calicut": "/courses/acca",
  "/professional-courses/acca-coaching-in-calicut": "/courses/acca",
  "/professional-courses/cma-usa-coaching-in-calicut": "/courses/cma-usa",
  "/professional-courses/best-cma-institute-in-calicut": "/courses/cma-usa",
  "/professional-courses/best-cma-india-institute-in-calicut": "/courses/cma-india",
  "/short-term-courses": "/courses/short-term",
  "/short-term-courses/advanced-tally-training": "/courses/tally",
  "/short-term-courses/advanced-zoho-training": "/courses/zoho",
  "/short-term-courses/ms-office-training": "/courses/ms-office",
  "/short-term-courses/diploma-in-office-administration": "/courses/office-administration",
  "/short-term-courses/diploma-in-financial-accounting": "/courses/diploma-in-financial-accounting",
  "/short-term-courses/masters-in-indian-and-foreign-accounting": "/courses/masters-in-indian-and-foreign-accounting",
  "/short-term-courses/international-accounting-course-in-calicut": "/courses/international-accounting-professional",
  "/short-term-courses/certification-in-indian-accounting": "/courses/certification-in-indian-accounting",
  "/short-term-courses/certification-in-gulf-accounting": "/courses/certification-in-gulf-accounting",
  // There is no all-courses page (courses are listed per type).
  "/courses": "/courses/professional",
  // Articles lived at the site root; they are now under /blog (imported with `manage.py import_blog`).
  ...Object.fromEntries(LEGACY_BLOG_SLUGS.map((slug) => [`/${slug}`, `/blog/${slug}`])),
  "/hello-world": "/blog/cma-vs-acca-comparison-guide",
  "/blog/hello-world": "/blog/cma-vs-acca-comparison-guide",
};

/** Sent with every page and file. */
const SECURITY_HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=31536000" }, // browsers ignore it on http (development)
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // no script-src: the pages are static, so their inline scripts cannot carry a per-request nonce
  { key: "Content-Security-Policy", value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  // Trailing slashes are removed by the last redirect below instead of by Next.js, whose own rule would run first and
  // send every old address (they all end in "/") through two redirects.
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      ...Object.entries(LEGACY_PAGES).flatMap(([source, destination]) => [
        { source, destination, permanent: true },
        { source: `${source}/`, destination, permanent: true },
      ]),
      { source: "/:path+/", destination: "/:path+", permanent: true },
    ];
  },
  // Uploaded files are also served from this site's own address, so share images, structured data and downloads
  // never depend on the backend's address being public (see publicMediaUrl in lib/media.ts).
  async rewrites() {
    return apiBase ? [{ source: "/media/:path*", destination: `${apiBase.origin}/media/:path*` }] : [];
  },
  async headers() {
    // files in /public have fixed names, so they are cached for a week (then refreshed in the background)
    const cache = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }];
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      { source: "/brand/:path*", headers: cache },
      { source: "/images/:path*", headers: cache },
    ];
  },
  // Content from the backend: refreshed hourly (or at once when saved in the admin). If the backend is down, the last
  // good copy is kept for up to 30 days instead of being replaced by an error.
  cacheLife: {
    content: { stale: 300, revalidate: 3600, expire: 60 * 60 * 24 * 30 },
  },
  images: {
    // 75: Next's default (logos); 85: photos (PHOTO_QUALITY in src/lib/images.ts)
    qualities: [75, 85],
    remotePatterns: apiBase
      ? [
          {
            protocol: apiBase.protocol.replace(":", "") as "http" | "https",
            hostname: apiBase.hostname,
            // On this machine any port is allowed, so running Django on another port (8000, 8001…) keeps
            // images working; for a real server the exact port from API_BASE_URL is required.
            ...(apiIsLocal ? {} : { port: apiBase.port }),
            pathname: "/media/**",
          },
        ]
      : [],
    // Only when API_BASE_URL points at this machine (local development): next/image blocks private IPs
    // by default. Never enable it for other hosts (SSRF risk).
    dangerouslyAllowLocalIP: apiIsLocal,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

/** Every canonical, sitemap and share address is built from NEXT_PUBLIC_SITE_URL, so never publish without a real one. */
function checkSiteUrl() {
  if (process.env.ALLOW_LOCAL_BUILD === "1") return; // trying out a production build on your own computer
  const value = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
  if (!/^https:\/\/[^/]+\.[^/]+$/.test(value) || /^https:\/\/(localhost|127\.)/.test(value)) {
    throw new Error(
      `NEXT_PUBLIC_SITE_URL must be the live address, e.g. https://capitus.in (now: "${value}"). ` +
        "To try a production build on this computer, set ALLOW_LOCAL_BUILD=1.",
    );
  }
}

export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD) checkSiteUrl();
  return nextConfig;
}
