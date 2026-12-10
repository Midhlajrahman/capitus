import Link from "next/link";
import { HomeIcon } from "./icons";

/**
 * Page header for inner pages: a centred, soft brand-tinted panel with a faint grid and two outlined rings,
 * a slim breadcrumb (Home · parents · current page), an optional eyebrow, the H1, intro and optional extras
 * (children, centred below). The fixed site header shows as a white bar on these pages.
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
    <div className="mx-auto w-full px-3 sm:px-4">
      {/* space reserved for the fixed site header */}
      <div aria-hidden className="h-[5.25rem] lg:h-[6rem]" />

      <section
        id="main-content"
        aria-labelledby="page-title"
        className="relative isolate overflow-hidden rounded-[1.25rem] bg-brand-soft/70 px-4 py-8 text-center sm:rounded-[1.75rem] sm:px-10 sm:py-10 lg:py-12"
      >
        {/* decoration: a faint grid fading out from the centre, and two outlined rings at the corners */}
        <div
          aria-hidden
          className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_60%_70%_at_50%_40%,black,transparent)]"
        />
        <div aria-hidden className="absolute -left-24 -bottom-36 -z-10 hidden h-64 w-64 rounded-full border-[24px] border-white/70 sm:block" />
        <div aria-hidden className="absolute -right-16 -top-20 -z-10 hidden h-48 w-48 rounded-full border-[18px] border-accent/60 sm:block" />

        <nav aria-label="Breadcrumb" className="flex justify-center">
          <ol className="flex min-w-0 max-w-full items-center gap-2 text-[0.75rem] text-muted sm:text-[0.8rem]">
            <li className="flex shrink-0 items-center gap-2">
              <Link href="/" className="inline-flex items-center gap-1.5 transition hover:text-secondary">
                <HomeIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                Home
              </Link>
              <span aria-hidden className="h-1 w-1 rounded-full bg-muted/40" />
            </li>
            {parents.map((p) => (
              <li key={p.href} className="flex shrink-0 items-center gap-2">
                <Link href={p.href} className="transition hover:text-secondary">
                  {p.name}
                </Link>
                <span aria-hidden className="h-1 w-1 rounded-full bg-muted/40" />
              </li>
            ))}
            <li aria-current="page" className="min-w-0 truncate font-medium text-secondary">
              {crumb}
            </li>
          </ol>
        </nav>

        {eyebrow && <p className="mt-4 text-xs font-semibold text-secondary sm:text-sm">{eyebrow}</p>}
        <h1
          id="page-title"
          className={`${eyebrow ? "mt-1.5" : "mt-3"} mx-auto max-w-3xl text-balance font-display text-[1.5rem] font-semibold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[2rem] lg:text-[2.4rem]`}
        >
          {title}
          {highlight && <span className="text-secondary"> {highlight}</span>}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-muted sm:text-[0.95rem]">{intro}</p>

        {/* optional extras (e.g. course facts, article date) */}
        {children && <div className="mt-5 flex justify-center sm:mt-6">{children}</div>}
      </section>
    </div>
  );
}
