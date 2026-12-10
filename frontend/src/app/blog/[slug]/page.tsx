import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageBanner } from "@/components/PageBanner";
import { ArticleBody } from "@/components/blog/ArticleBody";
import { ArrowRightIcon, ClockIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { formatDate, getBlogPost, getBlogPosts, type BlogPost } from "@/lib/cms";
import { blogPostingJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import { site, whatsappHref } from "@/lib/site";

/** Placeholder used only when the backend has no posts at build time (Cache Components needs one param). */
const PLACEHOLDER = "__no-posts__";

export async function generateStaticParams() {
  const slugs = (await getBlogPosts()).map((p) => ({ slug: p.slug }));
  return slugs.length > 0 ? slugs : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = slug === PLACEHOLDER ? null : await getBlogPost(slug);
  if (!post) return { title: "Article not found", robots: { index: false } };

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
      ...(post.image ? { images: [{ url: post.image.src, alt: post.image.alt }] } : {}),
    },
  };
}

export default function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  // Posts known at build time are fully prerendered; newer ones are read inside Suspense (request data).
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Article params={params} />
    </Suspense>
  );
}

function ArticleSkeleton() {
  return (
    <div className="mx-auto w-full p-3 sm:p-4" aria-busy="true">
      <div className="mx-2 mt-24 h-56 animate-pulse rounded-2xl bg-surface sm:mx-10 lg:mt-28" />
      <span className="sr-only">Loading article…</span>
    </div>
  );
}

/** About 200 words a minute, rounded up. */
function readingMinutes(html: string) {
  const words = html.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

async function Article({ params }: { params: PageProps<"/blog/[slug]">["params"] }) {
  const { slug } = await params;
  const post = slug === PLACEHOLDER ? null : await getBlogPost(slug);
  if (!post) notFound();

  const more = (await getBlogPosts()).filter((p) => p.slug !== post.slug).slice(0, 3);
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
        <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-muted">
          {date && (
            <time dateTime={post.publishedAt} className="font-medium text-ink">
              {date}
            </time>
          )}
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon className="h-4 w-4 text-secondary" /> {minutes} min read
          </span>
        </p>
      </PageBanner>

      <div className="mx-auto grid w-full gap-10 px-4 pb-12 pt-8 sm:px-14 sm:pb-16 sm:pt-10 lg:grid-cols-12 lg:gap-12 lg:px-16 lg:pb-20">
        <article className="min-w-0 lg:col-span-8">
          {post.image && (
            <Image
              src={post.image.src}
              alt={post.image.alt}
              width={post.image.width ?? 1200}
              height={post.image.height ?? 750}
              preload
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="h-auto w-full rounded-2xl border border-line bg-surface"
            />
          )}
          <div className="mt-8 max-w-[46rem]">
            <ArticleBody html={post.body} />
          </div>
        </article>

        <aside aria-label="More from Capitus" className="lg:col-span-4">
          <div className="space-y-6 lg:sticky lg:top-28">
            <div className="rounded-2xl border border-line bg-white p-6">
              <p className="font-display text-lg font-semibold text-ink">Questions about your course?</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Talk to a Capitus counsellor about courses, eligibility, batches and fees.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${site.phone.tel}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-secondary"
                >
                  <PhoneIcon className="h-4 w-4" /> Call us
                </a>
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-[#25d366]"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#25d366]" /> WhatsApp
                </a>
              </div>
            </div>

            {more.length > 0 && (
              <nav aria-labelledby="more-articles" className="rounded-2xl border border-line bg-white p-6">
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
