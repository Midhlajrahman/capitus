import type { NextConfig } from "next";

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

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // There is no all-courses page (courses are listed per type); old links to /courses land on the first type.
  async redirects() {
    return [
      { source: "/courses", destination: "/courses/professional", permanent: false },
      // Articles from the old capitus.in blog lived at the site root; they are now under /blog (imported with
      // `manage.py import_blog`). Keeps old links and search results working once this site replaces capitus.in.
      ...LEGACY_BLOG_SLUGS.map((slug) => ({ source: `/${slug}`, destination: `/blog/${slug}`, permanent: true })),
      { source: "/hello-world", destination: "/blog/cma-vs-acca-comparison-guide", permanent: true },
      { source: "/blog/hello-world", destination: "/blog/cma-vs-acca-comparison-guide", permanent: true },
    ];
  },
  images: {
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

export default nextConfig;
