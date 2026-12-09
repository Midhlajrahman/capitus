import Link from "next/link";
import { ChevronRightIcon } from "./icons";

/**
 * Page header for inner pages: a compact light grey panel with the breadcrumb, optional eyebrow, H1, intro and
 * optional extras (children, shown at the right on wide screens). The fixed site header shows as a white bar on these pages.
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
  const trail = [{ name: "Home", href: "/" }, ...parents];

  return (
    <div className="mx-auto w-full px-3 sm:px-4">
      {/* space reserved for the fixed site header */}
      <div aria-hidden className="h-[5.25rem] lg:h-[6rem]" />

      <section
        id="main-content"
        aria-labelledby="page-title"
        className="rounded-[1.25rem] border border-line bg-surface px-5 py-5 sm:rounded-[1.75rem] sm:px-8 sm:py-7 lg:flex lg:items-end lg:justify-between lg:gap-12 lg:px-10 lg:py-8"
      >
        <div className="min-w-0 max-w-3xl">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.82rem] text-muted">
              {trail.map((p) => (
                <li key={p.href} className="flex items-center gap-1.5">
                  <Link href={p.href} className="transition hover:text-ink">
                    {p.name}
                  </Link>
                  <ChevronRightIcon aria-hidden className="h-3 w-3 text-muted/50" />
                </li>
              ))}
              <li aria-current="page" className="font-medium text-ink">
                {crumb}
              </li>
            </ol>
          </nav>

          {eyebrow && <p className="mt-4 text-sm font-semibold text-secondary">{eyebrow}</p>}
          <h1
            id="page-title"
            className={`${eyebrow ? "mt-1.5" : "mt-3"} font-display text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[2.1rem] lg:text-[2.4rem]`}
          >
            {title}
            {highlight && <span className="text-secondary"> {highlight}</span>}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-[0.95rem]">{intro}</p>
        </div>
        {/* optional extras (e.g. course facts): below on phones, at the right on wide screens */}
        {children && <div className="mt-4 shrink-0 lg:mt-0">{children}</div>}
      </section>
    </div>
  );
}
