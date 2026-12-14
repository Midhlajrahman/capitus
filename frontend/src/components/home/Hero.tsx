import Link from "next/link";
import { getBrochureUrl, getHeroSlides, getResults } from "@/lib/cms";
import { ArrowRightIcon, DownloadIcon } from "../icons";
import { CountUp } from "./CountUp";
import { HeroBackgrounds, HeroControls, HeroSliderProvider, HeroText } from "./HeroSlider";


/**
 * Full-image hero card. The fixed site header floats over its top edge.
 * Layout: title block (left) + "Backed by Results" card (right), both along the bottom.
 * Motion (starts once the page loader has gone, see .anim-gate) is kept quiet: the text and buttons fade
 * up once and the stats count up. Nothing loops.
 * Slides (badge, title, highlight, description, background photo) come from Django admin via
 * getHeroSlides() — cached, refreshed on save, with a built-in fallback. Several active slides → slider
 * (see HeroSlider.tsx); one slide → static hero. Buttons and the results card are fixed.
 */
export async function Hero() {
  const [slides, brochureUrl] = await Promise.all([getHeroSlides(), getBrochureUrl()]);
  if (slides.length === 0) return null; // no active banner in the admin
  return (
    <div className="mx-auto w-full sm:p-4" data-hero>
      <HeroSliderProvider count={slides.length}>
      <div className="anim-gate relative isolate flex min-h-[max(32rem,78svh)] flex-col sm:min-h-[40rem] overflow-hidden bg-brand-dark sm:rounded-[2rem] text-white lg:h-[calc(100svh-2rem)] lg:max-h-[56rem] lg:min-h-[44rem]">
        {/* background */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          {/* photo fills the card exactly and stays still on scroll (no parallax — it read as a zoom) */}
          <div className="absolute inset-0">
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
          <div className="mt-auto grid gap-8 px-4 pb-6 pt-6 sm:px-10 sm:pb-10 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12 lg:px-12 lg:pb-12">
            <div className="max-w-[40rem]">
              <HeroText slides={slides} />

              <div className="mt-6 flex animate-fade-up flex-wrap gap-2.5 [animation-delay:750ms] sm:mt-8 sm:gap-3">
                <Link
                  href="/contact"
                  className="group relative inline-flex items-center justify-between gap-3 overflow-hidden rounded-full bg-accent py-1.5 pl-5 pr-1.5 sm:gap-5 sm:pl-7 font-semibold text-brand-dark transition hover:bg-accent-dark"
                >
                  <span className="relative">Enroll Now</span>
                  <span className="relative grid h-9 w-9 place-items-center rounded-full bg-brand text-white transition group-hover:translate-x-0.5 sm:h-10 sm:w-10">
                    <ArrowRightIcon className="h-4 w-4" />
                  </span>
                </Link>
                <a
                  href={brochureUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 sm:gap-2.5 sm:px-7 sm:py-3 font-semibold backdrop-blur-md transition hover:bg-white hover:text-brand"
                >
                  <DownloadIcon className="h-5 w-5" />
                  <span className="sm:hidden">Brochure</span>
                  <span className="hidden sm:inline">Download Brochure</span>
                </a>
              </div>
              <HeroControls />
            </div>

            {/* results card — inside the photo on desktop; below it on smaller screens (see after the card) */}
            <div className="hidden lg:block">
              <ResultsCard id="hero-results-title" />
            </div>
          </div>
        </section>
      </div>

      {/* phones & tablets: results sit under the photo so the hero itself stays short and the photo visible */}
      <div className="mt-3 px-4 sm:px-0 lg:hidden">
        <ResultsCard id="hero-results-title-sm" />
      </div>
      </HeroSliderProvider>
    </div>
  );
}

async function ResultsCard({ id }: { id: string }) {
  const { students, success } = await getResults();
  return (
    <aside
      aria-labelledby={id}
      className="w-full animate-fade-up rounded-[1.75rem] border border-line bg-white p-5 text-ink lg:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.55)] [animation-delay:900ms] sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-7 lg:block lg:w-[25rem] lg:border-0"
    >
      <h2 id={id} className="font-display text-lg font-semibold leading-snug sm:text-xl lg:text-2xl">
        Backed by Results.
        <span className="block text-secondary">Driven by Purpose.</span>
      </h2>

      <dl className="mt-4 grid grid-cols-2 divide-x divide-line sm:mt-0 sm:min-w-[18rem] lg:mt-6">
        {[students, success].map((r, i) => (
          <div key={r.label} className={`flex flex-col ${i === 0 ? "pr-5" : "pl-5"}`}>
            <dt className="text-sm text-muted">{r.label}</dt>
            <dd className="order-first font-display text-3xl font-bold tracking-tight text-brand sm:text-4xl lg:text-5xl">
              <CountUp to={Number(r.value)} delay={900 + i * 200} />
              <span className="text-secondary">{r.suffix}</span>
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
