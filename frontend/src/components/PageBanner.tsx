import Image from "next/image";
import Link from "next/link";

/**
 * Dark banner card that starts every inner page (the fixed header floats over its top, like the home hero).
 * Breadcrumbs, eyebrow, H1, intro, optional actions (children) and an optional right-hand aside.
 * The photo is decorative; neutral dark fades keep the white text readable.
 */
export function PageBanner({
  title,
  highlight,
  eyebrow,
  intro,
  crumb,
  image,
  children,
  aside,
}: {
  title: string;
  /** Words appended to the title in the accent colour. */
  highlight?: string;
  eyebrow: string;
  intro: string;
  crumb: string;
  image?: string | null;
  children?: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full p-3 sm:p-4">
      <div className="anim-gate relative isolate flex min-h-[30rem] flex-col overflow-hidden rounded-[2rem] bg-brand-dark text-white lg:min-h-[34rem]">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          {image ? (
            <>
              <div data-parallax="0.15" className="absolute inset-x-0 bottom-0 h-[120%] will-change-transform">
                <Image src={image} alt="" fill preload sizes="100vw" className="animate-hero-photo object-cover" />
              </div>
              <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/45 to-black/40" />
              <div className="absolute inset-y-0 left-0 w-full bg-linear-to-r from-black/60 via-black/20 to-transparent lg:w-2/3" />
            </>
          ) : (
            <>
              <div className="absolute inset-0 bg-linear-to-br from-brand via-brand-dark to-black" />
              <div className="bg-grid-light absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
            </>
          )}
        </div>

        {/* space reserved for the site header */}
        <div aria-hidden className="h-[4.75rem] shrink-0 sm:h-20" />

        <section id="main-content" aria-labelledby="page-title" className="mt-auto">
          <div className="grid gap-8 px-5 pb-8 pt-12 sm:px-10 sm:pb-12 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12 lg:px-12">
            <div className="max-w-3xl">
              <nav aria-label="Breadcrumb" className="animate-fade-up">
                <ol className="flex items-center gap-2 text-sm text-white/70">
                  <li>
                    <Link href="/" className="hover:text-white">
                      Home
                    </Link>
                  </li>
                  <li aria-hidden className="text-white/35">
                    /
                  </li>
                  <li aria-current="page" className="font-medium text-white">
                    {crumb}
                  </li>
                </ol>
              </nav>
              <p className="mt-5 inline-flex animate-fade-up items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-accent ring-1 ring-white/15 backdrop-blur-md">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
                {eyebrow}
              </p>
              <h1
                id="page-title"
                className="mt-4 animate-fade-up font-display text-[2.1rem] font-medium leading-[1.1] tracking-[-0.02em] sm:text-[2.75rem] lg:text-[3.25rem]"
              >
                {title}
                {highlight && <span className="text-accent"> {highlight}</span>}
              </h1>
              <p className="mt-4 max-w-2xl animate-fade-up text-base leading-relaxed text-white/80 sm:text-lg">{intro}</p>
              {children && <div className="mt-7 flex animate-fade-up flex-wrap gap-3">{children}</div>}
            </div>
            {aside && <div className="animate-fade-up">{aside}</div>}
          </div>
        </section>
      </div>
    </div>
  );
}
