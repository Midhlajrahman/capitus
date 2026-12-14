import Link from "next/link";
import { getBrochureUrl, getHeroSlides, getResults } from "@/lib/cms";
import { site } from "@/lib/site";
import { ArrowRightIcon, DownloadIcon } from "../icons";
import { Chamfer } from "../ui";
import { CountUp } from "./CountUp";
import { HeroCopy, HeroPhotos, HeroStage } from "./HeroPhotoSlider";
import { HeroArrows, HeroSliderProvider } from "./HeroSlider";

/**
 * Background-photo hero (alternative to HeroEditorial; app/page.tsx picks which one is shown).
 * One photo fills the whole card, the headline and buttons sit bottom-left, and the two results sit in a white
 * cut-corner notch at the bottom right (phones: a slim row under the buttons).
 * Photo, badge, headline and the text under it come from Django admin: Hero banners. Several active
 * banners make a slider (in `order`, see HeroPhotoSlider.tsx); one is shown as a static hero.
 * The two figures come from Django admin → Results, the PDF from Brochure.
 * No colour tint on the photo: only a neutral shadow under the header and behind the text, so white text stays readable.
 */
export async function HeroPhoto() {
  const [slides, brochureUrl] = await Promise.all([getHeroSlides(), getBrochureUrl()]);
  // No active banner in the admin: no hero. Keep room for the fixed header and the page's one h1 (for Google and
  // screen readers); the header turns solid when it finds no [data-hero] on the page (Header.tsx).
  if (slides.length === 0) {
    return (
      <div id="main-content" className="h-[5.25rem] lg:h-[6rem]">
        <h1 className="sr-only">
          {site.name}: {site.tagline}
        </h1>
      </div>
    );
  }
  return (
    <div className="mx-auto w-full sm:p-4" data-hero>
      <HeroSliderProvider count={slides.length}>
      <HeroStage className="anim-gate relative isolate flex min-h-[44rem] flex-col justify-end overflow-hidden bg-[#0c0c0e] text-white sm:min-h-[56rem] sm:rounded-[2rem] lg:h-[calc(100svh-2rem)] lg:max-h-[57rem] lg:min-h-[40rem] lg:rounded-br-none">
        {/* phones and tablets: the photo fills the upper part only, so the people stay above the text instead of behind it */}
        <div className="absolute inset-x-0 top-0 -z-10 h-[66%] lg:h-full">
          <HeroPhotos slides={slides} />
          <div aria-hidden className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-black/55 to-transparent" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-[#0c0c0e] via-black/60 to-transparent lg:h-3/5 lg:from-black/85 lg:via-black/45" />
        </div>

        <div className="px-5 pb-14 pt-32 sm:px-10 sm:pb-16 lg:px-12">
          <HeroCopy slides={slides} />

          <div className="mt-6 flex flex-wrap items-center gap-2.5 animate-fade-up [animation-delay:260ms] sm:mt-8 sm:gap-3">
            <Link
              href="/contact"
              className="group relative isolate inline-flex items-center gap-3 px-6 py-3.5 text-sm font-semibold text-brand-dark sm:px-8 sm:py-4 sm:text-base"
            >
              <Chamfer className="bg-accent group-hover:bg-accent-dark glass-btn" />
              Enroll Now
              <ArrowRightIcon className="h-4 w-4 -rotate-45 transition group-hover:rotate-0" />
            </Link>
            <a
              href={brochureUrl}
              target="_blank"
              rel="noreferrer"
              className="group relative isolate inline-flex items-center gap-2.5 px-5 py-3.5 text-sm font-semibold text-white transition hover:text-ink sm:px-7 sm:py-4 sm:text-base"
            >
              <Chamfer className="bg-white/15 group-hover:bg-white glass-btn glass-btn-blur" />
              <DownloadIcon className="h-4 w-4" />
              Brochure
            </a>
          </div>

          {/* phones and tablets: results as a slim row */}
          <Results className="mt-8 w-fit gap-8 border-t border-white/25 pt-5 lg:hidden" labelClass="text-white/75" />
          {/* phones and tablets: previous / next centred in their own row (only with two or more banners) */}
          <HeroArrows className="mt-8 justify-center lg:hidden" />
        </div>

        {/* desktop: previous / next centred along the bottom edge */}
        <HeroArrows className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 lg:flex" />

        {/* desktop: white notch cut out of the photo's corner (right padding leaves room for the WhatsApp button) */}
        <div
          className="absolute bottom-0 right-0 hidden bg-white pb-5 pl-14 pr-28 pt-7 text-ink lg:block"
          style={{ clipPath: "polygon(2rem 0, 100% 0, 100% 100%, 0 100%, 0 2rem)" }}
        >
          <Results className="gap-10" labelClass="text-muted" />
        </div>
      </HeroStage>
      </HeroSliderProvider>
    </div>
  );
}

async function Results({ className, labelClass }: { className: string; labelClass: string }) {
  const { students, success } = await getResults();
  return (
    <dl className={`flex ${className}`}>
      {[students, success].map((r, i) => (
        <div key={r.label} className="flex flex-col-reverse">
          <dt className={`mt-1 text-sm ${labelClass}`}>{r.label}</dt>
          <dd className="font-display text-2xl font-medium tracking-tight sm:text-3xl lg:text-4xl">
            <CountUp to={Number(r.value)} delay={500 + i * 200} />
            {r.suffix}
          </dd>
        </div>
      ))}
    </dl>
  );
}
