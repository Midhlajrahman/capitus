import Image from "next/image";
import Link from "next/link";
import { getBrochureUrl, getResults } from "@/lib/cms";
import { site } from "@/lib/site";
import { ArrowRightIcon, DownloadIcon, ShieldCheckIcon } from "../icons";
import { Chamfer } from "../ui";
import { CountUp } from "./CountUp";
import { PHOTO_QUALITY } from "@/lib/images";

const avatars = ["abija-jishu", "habeer-hussain", "aneesha-siddiq"];

/**
 * Editorial hero (home page), three columns on desktop over a dark navy card with a blue glow:
 *   [ tagline            ] [ students + cut-out portrait ] [ BIG UPPERCASE HEADLINE ]
 *   [ lime 80% card      ] [ white "Ready to start?" bar ] [ brochure download      ]
 * Thin guide lines, a split lime circle and glowing nodes decorate the grid.
 * Phones / tablets: headline → portrait (500+ and an 80% chip over it) → CTA bar with Enroll + Brochure.
 * The previous photo-slider hero is still in Hero.tsx (swap it back in app/page.tsx).
 */
export async function HeroEditorial() {
  const [brochureUrl, { students, success }] = await Promise.all([getBrochureUrl(), getResults()]);

  return (
    <div className="mx-auto w-full sm:p-4">
      <section
        id="main-content"
        aria-labelledby="hero-title"
        className="anim-gate relative isolate overflow-hidden bg-brand-dark text-white sm:rounded-[2rem] lg:h-[calc(100svh-2rem)] lg:max-h-[57rem] lg:min-h-[43rem]"
      >
        {/* ── background: blue glow behind the portrait + soft light arcs ── */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-[38%] h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-secondary/45 blur-[110px] lg:left-[48%]" />
          <div className="absolute -right-40 -top-56 h-[38rem] w-[70rem] rotate-[-8deg] rounded-[50%] border-t-[3px] border-secondary-light/40 blur-[3px]" />
          <div className="absolute -right-56 -top-40 h-[42rem] w-[74rem] rotate-[-6deg] rounded-[50%] border-t border-secondary-light/25 blur-[1px]" />
          <div className="absolute -bottom-72 -left-40 h-[36rem] w-[60rem] rotate-[10deg] rounded-[50%] border-t-2 border-secondary/40 blur-[2px]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(74,29,255,0.25),transparent_55%)]" />
          {/* guide line under the header */}
          <div className="absolute inset-x-0 top-[5.5rem] hidden h-px bg-white/10 lg:block" />
        </div>

        <div className="grid lg:h-full lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.55fr)_minmax(0,1.2fr)] lg:grid-rows-[minmax(0,1fr)_auto]">
          {/* ── HEADLINE (right column, top) ── first on phones */}
          <div className="relative px-5 pb-2 pt-28 sm:px-10 sm:pt-32 lg:col-start-3 lg:row-start-1 lg:flex lg:flex-col lg:justify-center lg:px-10 lg:pb-0 lg:pt-32 xl:px-12">
            <h1 id="hero-title" className="animate-fade-up [animation-delay:120ms]">
              <span className="block text-sm font-semibold text-accent sm:text-base">
                CA, ACCA &amp; CMA Coaching Institute in Calicut, Kerala
              </span>
              <span className="mt-3 block bg-linear-to-b from-white via-white to-white/45 bg-clip-text font-display text-[1.95rem] font-semibold uppercase leading-[1.04] tracking-[0.01em] text-transparent sm:text-[3rem] lg:text-[clamp(2rem,min(3.3vw,5.6vh),3.5rem)]">
                Redefining
                <br />
                success in
                <br />
                global
                <br />
                finance
              </span>
            </h1>

            <p className="mt-5 hidden max-w-sm text-[15px] leading-relaxed text-white/65 animate-fade-up [animation-delay:240ms] sm:block lg:hidden">
              Kerala&apos;s first commerce institute with practical learning, powered by an advanced accounting lab.
            </p>
          </div>

          {/* ── CENTRE: students + portrait + CTA bar ── */}
          <div className="relative flex flex-col lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:min-h-0">
            {/* students mentored */}
            <div className="absolute left-5 top-6 z-10 sm:left-10 lg:relative lg:left-auto lg:top-auto lg:px-12 lg:pt-36">
              <div className="flex items-end gap-2">
                {avatars.map((a, i) => (
                  <span
                    key={a}
                    className={`relative overflow-hidden ring-1 ring-white/20 ${i === 1 ? "h-12 w-12 sm:h-20 sm:w-20" : "h-9 w-9 sm:h-14 sm:w-14"}`}
                    style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)" }}
                  >
                    <Image quality={PHOTO_QUALITY} src={`/images/students/${a}.webp`} alt="" fill sizes="80px" className="object-cover" />
                  </span>
                ))}
              </div>
              {students && (
                <p className="mt-3 flex flex-col sm:mt-4">
                  <span className="font-display text-4xl font-light tracking-tight sm:text-6xl">
                    <CountUp to={Number(students.value)} delay={600} />
                    {students.suffix}
                  </span>
                  <span className="mt-1 text-sm text-white/70">
                    Students mentored
                    <br />
                    towards global careers
                  </span>
                </p>
              )}
            </div>

            {/* portrait (cut-out), standing on the CTA bar; it grows up behind the student figures */}
            <div className="relative h-[21rem] shrink-0 sm:h-[26rem] lg:h-auto lg:min-h-0 lg:flex-1">
              <Image quality={PHOTO_QUALITY}
                src="/images/hero-student.webp"
                alt="Smiling Capitus student in a black blazer with arms crossed"
                width={838}
                height={1081}
                preload
                sizes="(min-width: 1024px) 34vw, 80vw"
                className="pointer-events-none absolute bottom-0 left-[64%] h-full w-auto max-w-none -translate-x-1/2 animate-fade-up drop-shadow-[0_30px_40px_rgba(0,0,0,0.45)] [animation-delay:200ms] sm:left-[60%] lg:h-[calc(100%+11rem)]"
              />
            </div>

            {/* white CTA bar (slightly see-through + blurred) */}
            <div className="relative z-10 mx-3 mb-3 mt-auto grid gap-5 glass rounded-2xl bg-white/80 px-5 py-5 text-ink sm:mx-4 sm:mb-4 lg:m-0 lg:rounded-none sm:px-10 sm:py-7 lg:px-10">
              <div className="sm:flex sm:items-center sm:justify-between sm:gap-6">
                <p className="font-display text-[1.15rem] font-semibold leading-[1.2] sm:max-w-[16rem] sm:text-[1.35rem]">
                  Ready to build your career in finance?
                </p>
                <div className="mt-4 flex shrink-0 flex-wrap gap-2.5 sm:mt-0">
                  <Link
                    href="/contact"
                    className="group relative isolate inline-flex items-center gap-3 px-6 py-3.5 text-sm font-semibold text-white"
                  >
                    <Chamfer className="bg-brand group-hover:bg-secondary glass-btn" />
                    Enroll Now
                    <ArrowRightIcon className="h-4 w-4 -rotate-45 transition group-hover:rotate-0" />
                  </Link>
                  {/* phones / tablets: brochure lives here (desktop has its own corner) */}
                  <a
                    href={brochureUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group relative isolate inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-ink lg:hidden"
                  >
                    <Chamfer className="bg-accent group-hover:bg-accent-dark glass-btn" />
                    <DownloadIcon className="h-4 w-4" />
                    Brochure
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* ── LEFT, top: tagline (desktop only) ── */}
          <div className="relative hidden border-r border-white/10 px-8 lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:items-center lg:justify-center lg:pt-24 lg:text-center">
            {/* split lime circle where the guide lines cross */}
            <span
              aria-hidden
              className="absolute right-0 top-[5.5rem] h-16 w-16 -translate-y-1/2 translate-x-1/2 rounded-full"
              style={{ background: "conic-gradient(var(--color-accent) 0 25%, transparent 0 50%, var(--color-accent) 0 75%, transparent 0)" }}
            />
            <p className="max-w-[15rem] text-sm leading-relaxed text-white/55">
              <span className="text-white">Kerala&apos;s first</span> commerce institute with{" "}
              <span className="text-white">practical learning</span> in an advanced accounting lab
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/[0.07] py-1 pl-1 pr-3.5 text-xs font-medium text-white/85 ring-1 ring-white/15">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-secondary">
                <ShieldCheckIcon className="h-3.5 w-3.5" />
              </span>
              {site.certification}
            </p>
          </div>

          {/* ── LEFT, bottom: lime results card (slightly see-through + blurred) ── */}
          {success && (
            <div className="glass relative hidden bg-accent/85 text-brand-dark lg:col-start-1 lg:row-start-2 lg:flex lg:flex-col lg:justify-center lg:px-6 lg:py-8 xl:px-8">
              <div className="flex items-start justify-between gap-4">
                <p className="flex flex-col">
                  <span className="font-display text-5xl font-light tracking-tight xl:text-6xl">
                    <CountUp to={Number(success.value)} delay={800} />
                    {success.suffix}
                  </span>
                  <span className="mt-1 max-w-[14rem] text-sm leading-snug text-brand-dark/75">
                    Success rate with exam-focused, guided coaching
                  </span>
                </p>
                <Link
                  href="/about"
                  aria-label="About Capitus"
                  className="group relative isolate grid h-12 w-12 shrink-0 place-items-center"
                >
                  <Chamfer className="bg-white group-hover:bg-brand-dark glass-btn" size={9} />
                  <ArrowRightIcon className="h-5 w-5 -rotate-45 transition group-hover:rotate-0 group-hover:text-accent" />
                </Link>
              </div>
            </div>
          )}

          {/* ── RIGHT, bottom: brochure ── */}
          <div className="hidden lg:col-start-3 lg:row-start-2 lg:flex lg:flex-col lg:items-center lg:px-10 lg:pt-6 lg:justify-end lg:gap-0 lg:pb-10 lg:text-center">
            <a
              href={brochureUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Download our brochure (PDF)"
              className="flex shrink-0 items-center"
            >
              <span className="grid h-14 w-14 place-items-center rounded-full bg-accent text-brand-dark shadow-[0_0_0_8px_rgba(233,255,122,0.12)] transition hover:scale-105">
                <DownloadIcon className="h-5 w-5" />
              </span>
            </a>
            <div className="lg:mt-5">
              <a
                href={brochureUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-sm font-semibold uppercase tracking-wide text-white underline underline-offset-4 transition hover:text-accent lg:mt-5"
              >
                Download brochure
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
