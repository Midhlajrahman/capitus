import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { PageBanner } from "@/components/PageBanner";
import { BlogCard, BlogFeatured } from "@/components/home/Blog";
import { blogPosts, photos } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: "Insights — Career Guides for CA, ACCA & CMA Aspirants",
  description:
    "Career guides and course advice from Capitus Global Business School for CA, ACCA, CMA USA and CMA India aspirants.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const [featured, ...rest] = blogPosts;
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Insights", path: "/blog" }])]} />
      <PageBanner
        crumb="Insights"
        eyebrow="Insights"
        title="Career guides &"
        highlight="course advice"
        intro="Articles to help you choose the right path in accounting and finance — from CMA USA careers to the best courses after Plus Two."
        image={photos.gallery[2].src}
      />
      <section aria-label="Articles" className="pb-12 pt-6 sm:pb-16 sm:pt-10 lg:pb-20">
        <div className="mx-auto w-full px-8 sm:px-14 lg:px-16">
          {featured && <BlogFeatured p={featured} />}
          {rest.length > 0 && (
            <>
              <h2 className="mt-14 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                More <span className="text-secondary">articles</span>
              </h2>
              <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((p) => (
                  <li key={p.url}>
                    <BlogCard p={p} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </>
  );
}
