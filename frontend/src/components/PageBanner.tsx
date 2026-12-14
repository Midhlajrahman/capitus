import Link from "next/link";
import { HomeIcon } from "./icons";
import { DarkGlow, Node } from "./ui";

/**
 * Page header for inner pages, in the home hero's style: a dark navy panel (blue glow, light arcs, guide lines,
 * split lime circle), a slim breadcrumb (Home / parents / current page), an optional "/ eyebrow /", a big
 * uppercase H1, intro and optional extras (children, below). The fixed site header shows as a white bar on these pages.
 */
export function PageBanner({
  title,
  highlight,
  eyebrow,
  intro,
  crumb,
  parents = [],
  children,
}: {
  title: string;
  /** Words appended to the title in the brand colour. */
  highlight?: string;
  /** Small label above the title; leave out when the breadcrumb already says it. */
  eyebrow?: string;
  intro: string;
  crumb: string;
  /** Breadcrumb levels between Home and the current page, e.g. [{ name: "Professional courses", href: "/courses/professional" }]. */
  parents?: { name: string; href: string }[];
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full sm:px-4">
      {/* space reserved for the fixed site header */}
      <div aria-hidden className="h-[5.25rem] lg:h-[6rem]" />

      <section
        id="main-content"
        aria-labelledby="page-title"
        className="relative isolate overflow-hidden bg-brand-dark sm:rounded-card px-5 py-10 text-white sm:px-10 sm:py-14 lg:px-14 lg:py-16"
      >
        <DarkGlow />
        {/* guide lines + split lime circle, as in the home hero */}
        <div aria-hidden className="absolute inset-x-0 top-10 -z-10 h-px bg-white/10 sm:top-12" />
        <div aria-hidden className="absolute inset-y-0 right-[22%] -z-10 hidden w-px bg-white/10 lg:block" />
        <span
          aria-hidden
          className="absolute right-[22%] top-12 hidden h-14 w-14 -translate-y-1/2 translate-x-1/2 rounded-full lg:block"
          style={{ background: "conic-gradient(var(--color-accent) 0 25%, transparent 0 50%, var(--color-accent) 0 75%, transparent 0)" }}
        />
        <Node className="bottom-10 right-[22%] hidden translate-x-1/2 lg:grid" />

        <nav aria-label="Breadcrumb">
          <ol className="flex min-w-0 max-w-full items-center gap-2 text-[0.75rem] text-white/55 sm:text-[0.8rem]">
            <li className="flex shrink-0 items-center gap-2">
              <Link href="/" className="inline-flex items-center gap-1.5 transition hover:text-white">
                <HomeIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                Home
              </Link>
              <span aria-hidden>/</span>
            </li>
            {parents.map((p) => (
              <li key={p.href} className="flex shrink-0 items-center gap-2">
                <Link href={p.href} className="transition hover:text-white">
                  {p.name}
                </Link>
                <span aria-hidden>/</span>
              </li>
            ))}
            <li aria-current="page" className="min-w-0 truncate font-medium text-accent">
              {crumb}
            </li>
          </ol>
        </nav>

        <div className="mt-8 max-w-4xl sm:mt-10 lg:max-w-[70%]">
          {eyebrow && <p className="font-display text-sm font-semibold text-accent"><span aria-hidden className="opacity-60">/</span> {eyebrow} <span aria-hidden className="opacity-60">/</span></p>}
          <h1
            id="page-title"
            className={`${eyebrow ? "mt-3" : ""} text-balance font-display text-[1.65rem] font-semibold uppercase leading-[1.1] tracking-[0.01em] sm:text-[2.3rem] lg:text-[2.9rem]`}
          >
            <span className="title-light">{title}</span>
            {highlight && <span className="text-accent"> {highlight}</span>}
          </h1>
          <p className="mt-5 max-w-2xl text-pretty text-sm leading-relaxed text-white/65 sm:text-base">{intro}</p>

          {/* optional extras (e.g. course facts, article date) */}
          {children && <div className="mt-6 flex sm:mt-7">{children}</div>}
        </div>
      </section>
    </div>
  );
}
