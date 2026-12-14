import Image from "next/image";
import Link from "next/link";
import { SectionHead } from "../SectionHead";
import { formatDate, getBlogPosts, type BlogPost } from "@/lib/cms";
import { ArrowRightIcon } from "../icons";
import { PHOTO_QUALITY } from "@/lib/images";

/** Featured image, shown whole (it often contains text), or a plain panel with the topic if there is none. */
function Cover({ p, sizes, preload = false, zoom }: { p: BlogPost; sizes: string; preload?: boolean; zoom: string }) {
  if (!p.image) {
    return (
      <span aria-hidden className="absolute inset-0 grid place-items-center bg-brand-soft font-display text-2xl font-semibold text-secondary/60">
        {p.topic}
      </span>
    );
  }
  return (
    <Image quality={PHOTO_QUALITY}
      src={p.image.src}
      alt=""
      fill
      preload={preload}
      sizes={sizes}
      className={`object-contain transition duration-700 ${zoom}`}
    />
  );
}

/** Topic · date line. */
function Meta({ p }: { p: BlogPost }) {
  const date = formatDate(p.publishedAt);
  return date ? (
    <time dateTime={p.publishedAt} className="text-xs text-muted">
      {date}
    </time>
  ) : null;
}

/** One post card: full (uncropped) image, topic tag, title, excerpt, "Read article" footer. */
export function BlogCard({ p }: { p: BlogPost }) {
  return (
    <article className="group relative glass flex h-full flex-col rounded-card bg-white/55 p-3 ring-1 ring-line transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-38px_rgba(74,29,255,0.55)] hover:ring-secondary/40">
      <div className="relative aspect-[16/10] overflow-hidden rounded-inner bg-surface">
        <Cover p={p} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" zoom="group-hover:scale-[1.04]" />
        <span className="cut absolute left-3 top-3 bg-white/95 px-3 py-1 [--cut:6px] text-xs font-semibold text-secondary shadow-sm ring-1 ring-line">
          {p.topic}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-3 pb-2 pt-5">
        <Meta p={p} />
        <h3 className="mt-1.5 line-clamp-2 font-display text-lg font-semibold leading-snug text-ink">
          <Link
            href={`/blog/${p.slug}`}
            className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-secondary"
          >
            {p.title}
          </Link>
        </h3>
        <p className="mb-5 mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{p.excerpt}</p>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-4">
          <span className="text-sm font-semibold text-ink transition group-hover:text-secondary">Read article</span>
          <span className="cut grid h-9 w-9 place-items-center bg-brand-soft text-secondary [--cut:7px] transition duration-300 group-hover:-rotate-45 group-hover:bg-secondary group-hover:text-white">
            <ArrowRightIcon className="h-4 w-4" />
          </span>
        </div>
      </div>
    </article>
  );
}

/** Wide horizontal card for the newest post (Insights page). */
export function BlogFeatured({ p }: { p: BlogPost }) {
  return (
    <article className="group relative glass grid overflow-hidden rounded-card bg-white/55 p-3 ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-38px_rgba(74,29,255,0.55)] hover:ring-secondary/40 lg:grid-cols-[1.25fr_1fr] lg:gap-4">
      <div className="relative aspect-[16/9] overflow-hidden rounded-inner bg-surface lg:aspect-auto lg:min-h-80">
        <Cover p={p} sizes="(min-width: 1024px) 55vw, 100vw" preload zoom="group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-col justify-center px-3 pb-3 pt-6 sm:px-5 lg:py-8 lg:pr-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-brand-dark">Latest article</span>
          <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-secondary">{p.topic}</span>
          <Meta p={p} />
        </div>
        <h2 className="mt-5 font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl">
          <Link
            href={`/blog/${p.slug}`}
            className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-secondary"
          >
            {p.title}
          </Link>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{p.excerpt}</p>
        <span className="mt-7 inline-flex w-fit items-center gap-3 cut bg-brand py-3 px-5 text-sm font-semibold text-white transition group-hover:bg-secondary glass-btn">
          Read article
          <span aria-hidden className="grid place-items-center transition group-hover:translate-x-0.5">
            <ArrowRightIcon className="h-4 w-4" />
          </span>
        </span>
      </div>
    </article>
  );
}

/**
 * Latest 3 blog posts (from Django admin → Blog posts) as equal cards. The featured images contain text, so
 * they are shown whole (object-contain) rather than cropped. Whole card is clickable (stretched link on the
 * title). Hidden when there are no posts (or the backend is unreachable).
 */
export async function Blog() {
  const posts = (await getBlogPosts()).slice(0, 3);
  if (posts.length === 0) return null;
  return (
    <section id="blog" aria-labelledby="blog-title" className="glass-stage pb-12 sm:pb-16 lg:pb-20">
      <div className="mx-auto w-full px-4 sm:px-14 lg:px-16">
        <SectionHead
          id="blog-title"
          eyebrow="Insights"
          title={<>Latest from our <span className="text-secondary">blog</span></>}
          description="Career guides and course advice for CA, ACCA and CMA aspirants."
          action={{ href: "/blog", label: "View all articles", shortLabel: "View all" }}
        />

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p, i) => (
            <li key={p.id} className={i === 2 ? "sm:col-span-2 lg:col-span-1" : undefined}>
              <BlogCard p={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
