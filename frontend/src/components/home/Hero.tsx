import Link from "next/link";
import { site } from "@/lib/site";
import { heroResults } from "@/lib/content";
import { getHeroSlides } from "@/lib/cms";
import { ArrowRightIcon, DownloadIcon, StarIcon, UserIcon } from "../icons";
import { CountUp } from "./CountUp";
import { HeroBackgrounds, HeroControls, HeroSliderProvider, HeroText } from "./HeroSlider";


/**
 * Full-image hero card. The fixed site header floats over its top edge.
 * Layout: title block (left) + "Backed by Results" card (right), both along the bottom.
 * Motion (starts once the page loader has gone, see .anim-gate): photo settle + slow drift, word-by-word
 * title reveal, shine on the highlight, arrow nudge, count-up stats, avatar pop-in, gentle card float.
 * Slides (badge, title, highlight, description, background photo) come from Django admin via
 * getHeroSlides() — cached, refreshed on save, with a built-in fallback. Several active slides → slider
 * (see HeroSlider.tsx); one slide → static hero. Buttons and the results card are fixed.
 */
export async function Hero() {
  const slides = await getHeroSlides();
  return (
    <div className="mx-auto w-full p-3 sm:p-4">
      <HeroSliderProvider count={slides.length}>
      <div className="anim-gate relative isolate flex min-h-[640px] flex-col overflow-hidden rounded-[2rem] bg-brand-dark text-white lg:h-[calc(100svh-2rem)] lg:max-h-[56rem] lg:min-h-[44rem]">
        {/* background */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          {/* taller than the card so the photos can drift down (parallax) as the page scrolls */}
          <div data-parallax="0.2" className="absolute inset-x-0 bottom-0 h-[125%] will-change-transform">
            <HeroBackgrounds slides={slides} />
          </div>
          {/* soft fades: top (header), bottom (info bar), left (text) — the photo stays clear on the right */}
          <div className="absolute inset-x-0 top-0 h-2/5 bg-linear-to-b from-black/50 via-black/15 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-4/5 bg-linear-to-t from-black/75 via-black/35 to-transparent lg:h-3/5 lg:from-black/65 lg:via-black/20" />
          <div className="absolute inset-y-0 left-0 hidden w-2/3 bg-linear-to-r from-black/65 via-black/30 to-transparent lg:block" />
        </div>

        {/* space reserved for the site header, which floats over the top of this card */}
        <div aria-hidden className="h-[4.75rem] shrink-0 sm:h-20" />

        <section id="main-content" aria-labelledby="hero-title" className="flex flex-1 flex-col">
          {/* content: title block (left) + results card (right), aligned to the bottom */}
          <div className="mt-auto grid gap-8 px-5 pb-6 pt-10 sm:px-10 sm:pb-10 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12 lg:px-12 lg:pb-12">
            <div className="max-w-[40rem]">
              <HeroText slides={slides} />

              <div className="mt-8 flex animate-fade-up flex-col gap-3 [animation-delay:750ms] sm:flex-row">
                <Link
                  href="#contact"
                  className="group relative inline-flex items-center justify-between gap-5 overflow-hidden rounded-full bg-accent py-1.5 pl-7 pr-1.5 font-semibold text-brand-dark transition hover:bg-accent-dark"
                >
                  <span className="relative">Enroll Now</span>
                  <span className="relative grid h-10 w-10 place-items-center rounded-full bg-brand text-white transition group-hover:translate-x-0.5">
                    <ArrowRightIcon className="h-4 w-4 animate-nudge group-hover:animate-none" />
                  </span>
                </Link>
                <a
                  href={site.brochureUrl}
                  download
                  className="inline-flex items-center justify-center gap-2.5 rounded-full border border-white/30 bg-white/10 px-7 py-3 font-semibold backdrop-blur-md transition hover:bg-white hover:text-brand"
                >
                  <DownloadIcon className="h-5 w-5" />
                  Download Brochure
                </a>
              </div>
              <HeroControls />
            </div>

            {/* results card (bobs gently on desktop) */}
            <div className="lg:animate-float-soft lg:[animation-delay:1.6s]">
            <aside
              aria-labelledby="hero-results-title"
              className="w-full animate-fade-up rounded-[1.75rem] bg-white p-6 text-ink shadow-[0_24px_60px_-28px_rgba(0,0,0,0.55)] [animation-delay:900ms] sm:max-w-md lg:w-[25rem] lg:p-7"
            >
              <h2 id="hero-results-title" className="font-display text-xl font-semibold leading-snug lg:text-2xl">
                Backed by Results.
                <span className="block text-secondary">Driven by Purpose.</span>
              </h2>

              <dl className="mt-6 grid grid-cols-2 divide-x divide-line">
                {heroResults.map((r, i) => (
                  <div key={r.label} className={`flex flex-col ${i === 0 ? "pr-5" : "pl-5"}`}>
                    <dt className="text-sm text-muted">{r.label}</dt>
                    <dd className="order-first font-display text-4xl font-bold tracking-tight text-brand lg:text-5xl">
                      <CountUp to={Number(r.value)} delay={900 + i * 200} />
                      <span className="text-secondary">{r.suffix}</span>
                    </dd>
                  </div>
                ))}
              </dl>

              {site.rating && (
                <Link href="#results" className="group mt-6 flex items-center gap-3 border-t border-line pt-5">
                  <span aria-hidden className="flex -space-x-2.5">
                    {["bg-brand text-white", "bg-secondary text-white", "bg-secondary-light text-white", "bg-accent text-brand-dark"].map((c, i) => (
                      <span
                        key={c}
                        className={`grid h-9 w-9 animate-pop place-items-center rounded-full ring-2 ring-white ${c}`}
                        style={{ animationDelay: `${1300 + i * 100}ms` }}
                      >
                        <UserIcon className="h-4 w-4" />
                      </span>
                    ))}
                  </span>
                  <span className="leading-tight">
                    <span className="flex items-center gap-1.5">
                      <span
                        role="img"
                        aria-label={`Rated ${site.rating.value} out of ${site.rating.outOf} by our students`}
                        className="flex gap-0.5 text-[#f5b400]"
                      >
                        {Array.from({ length: site.rating.outOf }, (_, i) => (
                          <StarIcon key={i} className="h-3.5 w-3.5" />
                        ))}
                      </span>
                      <span aria-hidden className="text-sm font-bold">
                        {site.rating.value.toFixed(1)}
                        <span className="font-medium text-muted">/{site.rating.outOf}</span>
                      </span>
                    </span>
                    <span className="mt-1 block whitespace-nowrap text-sm text-muted underline-offset-4 group-hover:text-secondary group-hover:underline">
                      Rated by our students
                    </span>
                  </span>
                  <ArrowRightIcon className="ml-auto h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-secondary" />
                </Link>
              )}
            </aside>
            </div>
          </div>
        </section>
      </div>
      </HeroSliderProvider>
    </div>
  );
}
