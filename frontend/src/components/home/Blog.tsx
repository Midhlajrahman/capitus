import Image from "next/image";
import { Eyebrow } from "../Eyebrow";
import { blogPosts, type BlogPost } from "@/lib/content";
import { ArrowRightIcon } from "../icons";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

/** One post card: full (uncropped) image, topic tag, title, excerpt, "Read article" footer. */
export function BlogCard({ p }: { p: BlogPost }) {
  return (
    <article className="group relative flex h-full flex-col rounded-[1.75rem] bg-white p-3 ring-1 ring-line transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-38px_rgba(31,99,210,0.55)] hover:ring-secondary/40">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[1.25rem] bg-surface">
        <Image
          src={p.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
          className="object-contain transition duration-700 group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-secondary shadow-sm ring-1 ring-line">
          {p.topic}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-3 pb-2 pt-5">
        <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug text-ink">
          <a
            href={p.url}
            {...ext}
            className="after:absolute after:inset-0 after:rounded-[1.75rem] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-secondary"
          >
            {p.title}
          </a>
        </h3>
        <p className="mb-5 mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{p.excerpt}</p>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-4">
          <span className="text-sm font-semibold text-ink transition group-hover:text-secondary">Read article</span>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-soft text-secondary transition duration-300 group-hover:-rotate-45 group-hover:bg-secondary group-hover:text-white">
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
    <article className="group relative grid overflow-hidden rounded-[1.75rem] bg-white p-3 ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-38px_rgba(31,99,210,0.55)] hover:ring-secondary/40 lg:grid-cols-[1.25fr_1fr] lg:gap-4">
      <div className="relative aspect-[16/9] overflow-hidden rounded-[1.25rem] bg-surface lg:aspect-auto lg:min-h-80">
        <Image
          src={p.image}
          alt=""
          fill
          preload
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-contain transition duration-700 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-col justify-center px-3 pb-3 pt-6 sm:px-5 lg:py-8 lg:pr-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-brand-dark">Latest article</span>
          <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-secondary">{p.topic}</span>
        </div>
        <h2 className="mt-5 font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl">
          <a
            href={p.url}
            {...ext}
            className="after:absolute after:inset-0 after:rounded-[1.75rem] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-secondary"
          >
            {p.title}
          </a>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{p.excerpt}</p>
        <span className="mt-7 inline-flex w-fit items-center gap-3 rounded-full bg-brand py-1.5 pl-5 pr-1.5 text-sm font-semibold text-white transition group-hover:bg-secondary">
          Read article
          <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-brand transition group-hover:-rotate-45">
            <ArrowRightIcon className="h-4 w-4" />
          </span>
        </span>
      </div>
    </article>
  );
}

/**
 * Latest 3 blog posts as equal cards. The featured images contain text, so they are shown whole
 * (object-contain) rather than cropped. Whole card is clickable (stretched link on the title).
 */
export function Blog() {
  const posts = blogPosts.slice(0, 3);
  if (posts.length === 0) return null;
  return (
    <section id="blog" aria-labelledby="blog-title" className="pb-12 sm:pb-16 lg:pb-20">
      <div className="mx-auto w-full px-8 sm:px-14 lg:px-16">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow>Insights</Eyebrow>
            <h2 id="blog-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Latest from our <span className="text-secondary">blog</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
              Career guides and course advice for CA, ACCA and CMA aspirants.
            </p>
          </div>
          <a
            href="/blog"
            className="group inline-flex shrink-0 items-center gap-3 self-start rounded-full bg-brand py-1.5 pl-5 pr-1.5 text-sm font-semibold text-white transition hover:bg-secondary lg:self-auto"
          >
            View all articles
            <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-brand transition group-hover:translate-x-0.5">
              <ArrowRightIcon className="h-4 w-4" />
            </span>
          </a>
        </div>

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p, i) => (
            <li key={p.url} className={i === 2 ? "sm:col-span-2 lg:col-span-1" : undefined}>
              <BlogCard p={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
