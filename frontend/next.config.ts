import type { NextConfig } from "next";

// Django backend (server-side env). Its /media/ images are optimised by next/image.
const apiBase = process.env.API_BASE_URL ? new URL(process.env.API_BASE_URL) : null;
const apiIsLocal = apiBase ? ["localhost", "127.0.0.1", "::1"].includes(apiBase.hostname) : false;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // There is no all-courses page (courses are listed per type); old links to /courses land on the first type.
  async redirects() {
    return [{ source: "/courses", destination: "/courses/professional", permanent: false }];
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
