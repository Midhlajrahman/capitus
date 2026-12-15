import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { PageBanner } from "@/components/PageBanner";
import { ArticleBody } from "@/components/blog/ArticleBody";
import { ArrowRightIcon, ClockIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { formatDate, getBlogPost, getBlogPosts, getContact, getCourses, type BlogPost } from "@/lib/cms";
import { blogPostingJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import { mentionedCourses, relatedPosts } from "@/lib/related";
import { shareImages } from "@/lib/seo";
import { site, whatsappHref } from "@/lib/site";
import { PHOTO_QUALITY } from "@/lib/images";

/** Placeholder used only when the backend has no posts at build time (Cache Components needs one param). */
const PLACEHOLDER = "__no-posts__";

/**
 * Always send complete pages: the article is in its normal place in the HTML, and an unknown address answers 404 from
 * the first visit. Posts added after the build are rendered on their first visit, then cached.
 */
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const slugs = (await getBlogPosts()).map((p) => ({ slug: p.slug }));
  return slugs.length > 0 ? slugs : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = slug === PLACEHOLDER ? null : await getBlogPost(slug);
  if (!post) notFound(); // the site's 404 page, with its own title

  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const path = `/blog/${post.slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      locale: "en_IN",
      siteName: site.name,
      title,
      description,
      url: path,
      publishedTime: post.publishedAt,
      ...(post.updatedAt ? { modifiedTime: post.updatedAt } : {}),
      section: post.topic,
      images: shareImages(post.image && { url: post.image.src, width: post.image.width, height: post.image.height }, post.image?.alt ?? title),
    },
  };
}

/** About 200 words a minute, rounded up. */
function readingMinutes(html: string) {
  const words = html.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = slug === PLACEHOLDER ? null : await getBlogPost(slug);
  if (!post) notFound();

  const [posts, { professional }, contact] = await Promise.all([getBlogPosts(), getCourses(), getContact()]);
  const more = relatedPosts(post, posts);
  const courses = mentionedCourses(post, professional);
  const date = formatDate(post.publishedAt);
  const minutes = readingMinutes(post.body);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Insights", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
          blogPostingJsonLd(post),
        ]}
      />
      <PageBanner crumb={post.title} parents={[{ name: "Insights", href: "/blog" }]} title={post.title} intro={post.excerpt}>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/65">
          {date && (
            <time dateTime={post.publishedAt} className="font-medium text-white">
              {date}
            </time>
          )}
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon className="h-4 w-4 text-accent" /> {minutes} min read
          </span>
        </p>
      </PageBanner>

      <div className="glass-stage mx-auto grid w-full gap-10 px-4 pb-12 pt-8 sm:px-14 sm:pb-16 sm:pt-10 lg:grid-cols-12 lg:gap-12 lg:px-16 lg:pb-20">
        <article className="min-w-0 lg:col-span-8">
          {post.image && (
            <Image quality={PHOTO_QUALITY}
              src={post.image.src}
              alt={post.image.alt}
              width={post.image.width ?? 1200}
              height={post.image.height ?? 750}
              preload
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="h-auto w-full rounded-card border border-line bg-surface"
            />
          )}
          <div className="mt-8 max-w-[46rem]">
            <ArticleBody html={post.body} />
          </div>
        </article>

        <aside aria-label="More from Capitus" className="lg:col-span-4">
          <div className="space-y-6 lg:sticky lg:top-28">
            <div className="glass rounded-card border border-line bg-white/55 p-6">
              <p className="font-display text-lg font-semibold text-ink">Questions about your course?</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Talk to a Capitus counsellor about courses, eligibility, batches and fees.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${contact.phone.tel}`}
                  className="inline-flex items-center justify-center gap-2 rounded-inner bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-secondary"
                >
                  <PhoneIcon className="h-4 w-4" /> Call us
                </a>
                <a
                  href={whatsappHref(contact)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-inner border border-line px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-[#25d366]"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#25d366]" /> WhatsApp
                </a>
              </div>
            </div>

            {courses.length > 0 && (
              <nav aria-labelledby="article-courses" className="glass rounded-card border border-line bg-white/55 p-6">
                <p id="article-courses" className="font-display text-lg font-semibold text-ink">
                  Courses in this article
                </p>
                <ul className="mt-3 divide-y divide-line">
                  {courses.map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={`/courses/${c.slug}`}
                        className="group flex items-center justify-between gap-3 py-3 text-sm font-semibold text-ink hover:text-secondary"
                      >
                        {c.title}
                        <ArrowRightIcon className="h-4 w-4 shrink-0 text-secondary transition group-hover:translate-x-0.5" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            {more.length > 0 && (
              <nav aria-labelledby="more-articles" className="glass rounded-card border border-line bg-white/55 p-6">
                <p id="more-articles" className="font-display text-lg font-semibold text-ink">
                  More articles
                </p>
                <ul className="mt-3 divide-y divide-line">
                  {more.map((p) => (
                    <MoreLink key={p.id} p={p} />
                  ))}
                </ul>
                <Link
                  href="/blog"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:text-brand"
                >
                  All articles <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </nav>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}

function MoreLink({ p }: { p: BlogPost }) {
  return (
    <li>
      <Link href={`/blog/${p.slug}`} className="group block py-3">
        <span className="text-xs font-semibold text-secondary">{p.topic}</span>
        <span className="mt-0.5 block text-sm font-semibold leading-snug text-ink group-hover:text-secondary">
          {p.title}
        </span>
      </Link>
    </li>
  );
}
