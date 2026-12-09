import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { heroResults } from "@/lib/content";
import { ArrowRightIcon, DownloadIcon, ShieldCheckIcon, StarIcon, UserIcon } from "../icons";
import { CountUp } from "./CountUp";

const titleWords = [
  ..."CA, ACCA & CMA Coaching Institute in".split(" ").map((text) => ({ text, highlight: false })),
  ..."Calicut, Kerala".split(" ").map((text) => ({ text, highlight: true })),
];

/**
 * Full-image hero card. The fixed site header floats over its top edge.
 * Layout: title block (left) + "Backed by Results" card (right), both along the bottom.
 * Motion (starts once the page loader has gone, see .anim-gate): photo settle + slow drift, word-by-word
 * title reveal, shine on the highlight, arrow nudge, count-up stats, avatar pop-in, gentle card float.
 * Background: site.heroBackground photo, or a brand gradient + portrait cut-out fallback.
 */
export function Hero() {
  const hasPhoto = Boolean(site.heroBackground);
  return (
    <div className="mx-auto w-full p-3 sm:p-4">
      <div className="anim-gate relative isolate flex min-h-[640px] flex-col overflow-hidden rounded-[2rem] text-white lg:h-[calc(100svh-2rem)] lg:max-h-[56rem] lg:min-h-[44rem]">
        {/* background */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          {hasPhoto ? (
            <>
              {/* taller than the card so the photo can drift down (parallax) as the page scrolls */}
              <div data-parallax="0.2" className="absolute inset-x-0 bottom-0 h-[125%] will-change-transform">
                <Image src={site.heroBackground!} alt="" fill preload sizes="100vw" className="animate-hero-photo object-cover will-change-transform" />
              </div>
              {/* soft fades: top (header), bottom (info bar), left (text) — the photo stays clear on the right */}
              <div className="absolute inset-x-0 top-0 h-2/5 bg-linear-to-b from-black/50 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-4/5 bg-linear-to-t from-black/75 via-black/35 to-transparent lg:h-3/5 lg:from-black/65 lg:via-black/20" />
              <div className="absolute inset-y-0 left-0 hidden w-2/3 bg-linear-to-r from-black/65 via-black/30 to-transparent lg:block" />
            </>
          ) : (
            <>
              <div className="absolute inset-0 bg-linear-to-br from-secondary via-brand to-brand-dark" />
              <div className="absolute inset-0 bg-[radial-gradient(45%_55%_at_60%_60%,rgba(233,255,122,0.18),transparent)]" />
              <div className="bg-grid-light absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
              <div className="absolute inset-0 bg-linear-to-t from-brand-dark/90 via-brand-dark/20 to-brand-dark/30" />
            </>
          )}
        </div>

        {/* space reserved for the site header, which floats over the top of this card */}
        <div aria-hidden className="h-[4.75rem] shrink-0 sm:h-20" />

        <section id="main-content" aria-labelledby="hero-title" className="flex flex-1 flex-col">
          {/* portrait (fallback mode only, desktop) — tiny "sizes" on mobile keeps the download negligible */}
          {!hasPhoto && (
            <Image
              src="/images/hero-student.webp"
              alt=""
              aria-hidden
              width={838}
              height={1081}
              loading="eager"
              sizes="(min-width: 1024px) 34rem, 1px"
              className="pointer-events-none absolute bottom-0 right-[8%] -z-10 hidden h-[78%] w-auto animate-rise drop-shadow-[0_30px_60px_rgba(0,0,0,0.45)] lg:block"
            />
          )}

          {/* content: title block (left) + results card (right), aligned to the bottom */}
          <div className="mt-auto grid gap-8 px-5 pb-6 pt-10 sm:px-10 sm:pb-10 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12 lg:px-12 lg:pb-12">
            <div className="max-w-[40rem]">
              <p className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-white/20 bg-white/10 py-1 pl-1 pr-3.5 text-xs font-medium backdrop-blur-md sm:text-sm">
                <span className="relative grid h-6 w-6 place-items-center rounded-full bg-secondary text-white">
                  <span aria-hidden className="absolute inset-0 animate-ping-soft rounded-full bg-secondary/70" />
                  <ShieldCheckIcon className="relative h-3.5 w-3.5" />
                </span>
                {site.certification}
              </p>

              <h1
                id="hero-title"
                className="mt-5 font-display text-[2.1rem] font-medium leading-[1.1] tracking-[-0.02em] [text-wrap:balance] sm:text-[2.75rem] lg:text-[3.25rem]"
              >
                {titleWords.map((w, i) => (
                  <span key={i}>
                    <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-top">
                      <span className="inline-block animate-word-up" style={{ animationDelay: `${100 + i * 70}ms` }}>
                        {w.highlight ? <span className="text-shine animate-shine [animation-delay:1.6s]">{w.text}</span> : w.text}
                      </span>
                    </span>{" "}
                  </span>
                ))}
              </h1>

              <p className="mt-5 max-w-lg animate-fade-up text-[15px] leading-relaxed text-white/80 [animation-delay:600ms] sm:text-base">
                Capitus Global Business School offers expert coaching for CA, ACCA, CMA USA and CMA India, plus
                job-oriented short-term accounting courses for students and job seekers in Kozhikode.
              </p>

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
    </div>
  );
}
