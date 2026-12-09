import type { MetadataRoute } from "next";
import { getCourses } from "@/lib/cms";
import { site } from "@/lib/site";

/** /sitemap.xml: main pages plus every active course page from the backend. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { professional, shortTerm } = await getCourses();
  const pages = ["", "/about", "/courses/professional", "/courses/short-term", "/blog", "/contact"].map((path) => ({
    url: `${site.url}${path}`,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.8,
  }));
  const courses = [...professional, ...shortTerm].map((c) => ({
    url: `${site.url}/courses/${c.slug}`,
    changeFrequency: "monthly" as const,
    priority: c.type === "professional" ? 0.8 : 0.6,
  }));
  return [...pages, ...courses];
}
