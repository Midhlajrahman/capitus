import type { MetadataRoute } from "next";
import { getBlogPosts, getCourse, getCourses } from "@/lib/cms";
import { site } from "@/lib/site";

/**
 * /sitemap.xml: main pages plus every active course page and blog article from the backend. Courses that still have
 * almost no text are left out (they are also marked noindex).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ professional, shortTerm }, posts] = await Promise.all([getCourses(), getBlogPosts()]);
  const pages = ["", "/about", "/courses/professional", "/courses/short-term", "/blog", "/placements", "/gallery", "/contact", "/privacy-policy"].map((path) => ({
    url: `${site.url}${path}`,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : path === "/privacy-policy" ? 0.2 : 0.8,
  }));
  const details = await Promise.all([...professional, ...shortTerm].map((c) => getCourse(c.slug)));
  const courses = details.filter((c) => c?.indexable).map((c) => ({
    url: `${site.url}/courses/${c!.slug}`,
    ...(c!.updatedAt ? { lastModified: c!.updatedAt } : {}),
    changeFrequency: "monthly" as const,
    priority: c!.type === "professional" ? 0.8 : 0.6,
  }));
  const articles = posts.map((p) => ({
    url: `${site.url}/blog/${p.slug}`,
    ...(p.updatedAt ? { lastModified: p.updatedAt } : {}),
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));
  return [...pages, ...courses, ...articles];
}
