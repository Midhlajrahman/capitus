import Link from "next/link";
import { courses, heroStats, photos } from "@/lib/content";
import { site } from "@/lib/site";
import { ArrowRightIcon, CheckIcon, ShieldCheckIcon } from "../icons";
import { ImageSlot } from "../ImageSlot";
import { CountUp } from "./CountUp";

/** Stats still waiting for real figures (e.g. "[YEARS]") are hidden rather than shown as placeholders. */
const isReady = (v: string) => !v.startsWith("[");

/**
 * "Who We Are", bento layout:
 *  header  — eyebrow + headline (left) · approved copy, verbatim + CTAs (right)
 *  bento   — big photo with ISO badge · students stat · course-tracks stat · programmes card · photos
 */
export function About() {
  const [main, second, third] = photos.intro;
  const students = heroStats.find((s) => s.label === "Students mentored");
  const tracks = heroStats.find((s) => s.label === "Professional course tracks");
  const extraStats = heroStats.filter((s) => s !== students && s !== tracks && isReady(s.value));

  return (
    <section id="about" aria-labelledby="about-title" className="py-16 sm:py-24">
      <div className="mx-auto w-full px-8 sm:px-14 lg:px-16">
        {/* header */}
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-secondary">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-secondary" />
              Who we are
            </p>
            <h2
              id="about-title"
              className="mt-5 font-display text-[1.85rem] font-semibold leading-[1.15] tracking-tight text-ink [text-wrap:balance] sm:text-[2.6rem]"
            >
              Committed to shaping the future of aspiring finance and accounting professionals through{" "}
              <span className="text-secondary">industry-focused education and expert mentorship.</span>
            </h2>
          </div>

          <div data-reveal className="space-y-4 leading-relaxed text-muted lg:pt-12">
            <p>
              At Capitus Global Business School, we are committed to shaping the future of aspiring finance and
              accounting professionals through industry-focused education and expert mentorship. Recognized as the Best
              CA, CMA (USA &amp; IND), ACCA Institute in Calicut, Kerala, Capitus has become a trusted destination for
              students seeking globally recognized professional accounting qualifications.
            </p>
            <p>
              With a strong academic foundation and a career-oriented approach, Capitus offers comprehensive coaching
              for prestigious courses, including Chartered Accountancy (CA), Association of Chartered Certified
              Accountants (ACCA), Certified Management Accountant CMA, CMA USA, and CMA IND. In addition, we provide
              specialized short-term accounting courses designed to help students and job seekers build practical
              accounting skills and improve career opportunities in today&apos;s competitive market.
            </p>
            <div className="flex flex-col gap-3 pt-3 sm:flex-row">
              <Link
                href="#courses"
                className="group inline-flex items-center justify-between gap-5 rounded-full bg-brand py-1.5 pl-6 pr-1.5 font-semibold text-white transition hover:bg-brand-dark"
              >
                Explore our courses
                <span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-brand-dark transition group-hover:translate-x-0.5">
                  <ArrowRightIcon className="h-4 w-4" />
                </span>
              </Link>
              <Link
                href="#enquire"
                className="inline-flex items-center justify-center rounded-full border border-line px-6 py-3 font-semibold text-ink transition hover:border-secondary hover:text-secondary"
              >
                Talk to a counsellor
              </Link>
            </div>
          </div>
        </div>

        {/* bento */}
        <div className="mt-12 grid grid-cols-2 gap-4 lg:mt-16 lg:grid-cols-4 lg:grid-rows-[minmax(15rem,auto)_minmax(15rem,auto)]">
          {/* big photo */}
          <div
            data-reveal
            className="group relative col-span-2 h-80 overflow-hidden rounded-[1.75rem] lg:row-span-2 lg:h-auto"
          >
            <ImageSlot photo={main} sizes="(min-width: 1024px) 50vw, 100vw" className="transition duration-700 group-hover:scale-105" />
            <div aria-hidden className="absolute inset-0 bg-linear-to-t from-brand-dark/70 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-2xl bg-white/95 p-3 pr-5 shadow-lg backdrop-blur sm:right-auto">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-white">
                <ShieldCheckIcon className="h-6 w-6" />
              </span>
              <span className="leading-tight">
                <span className="block font-semibold text-ink">{site.certification}</span>
                <span className="block text-xs text-muted">Quality management system</span>
              </span>
            </div>
          </div>

          {/* students stat */}
          {students && (
            <div
              data-reveal
              className="relative flex flex-col justify-between overflow-hidden min-h-40 rounded-[1.75rem] bg-brand p-5 text-white sm:p-7 transition duration-300 hover:-translate-y-1"
            >
              <div aria-hidden className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-secondary/40 blur-2xl" />
              <p className="relative text-sm font-medium text-white/70">{students.label}</p>
              <p className="relative font-display text-5xl font-bold tracking-tight sm:text-6xl">
                {isReady(students.value) ? <CountUp to={Number(students.value)} delay={200} /> : students.value}
                <span className="text-accent">{students.suffix}</span>
              </p>
            </div>
          )}

          {/* course tracks stat */}
          {tracks && (
            <div
              data-reveal
              className="relative flex flex-col justify-between overflow-hidden min-h-40 rounded-[1.75rem] bg-secondary p-5 text-white sm:p-7 transition duration-300 hover:-translate-y-1"
            >
              <div aria-hidden className="bg-grid-light absolute inset-0 opacity-40" />
              <p className="relative text-sm font-medium text-white/80">{tracks.label}</p>
              <p className="relative font-display text-5xl font-bold tracking-tight sm:text-6xl">
                {tracks.value}
                <span className="text-accent">{tracks.suffix}</span>
              </p>
            </div>
          )}

          {/* programmes */}
          <div data-reveal className="col-span-2 rounded-[1.75rem] bg-surface p-6 ring-1 ring-line sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-xl font-semibold text-ink">Programmes we coach</h3>
              <Link href="#courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline">
                View all
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
            <ul data-no-reveal className="mt-5 flex flex-wrap gap-2.5">
              {courses.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/courses/${c.slug}`}
                    className="group inline-flex items-center gap-2 rounded-full bg-white py-2 pl-2 pr-4 text-sm font-medium text-ink ring-1 ring-line transition hover:-translate-y-0.5 hover:bg-brand hover:text-white hover:ring-brand"
                  >
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-secondary/10 text-secondary transition group-hover:bg-accent group-hover:text-brand-dark">
                      <CheckIcon className="h-3.5 w-3.5" />
                    </span>
                    {c.title.replace(" Coaching", "")}
                  </Link>
                </li>
              ))}
            </ul>
            {/* supporting photos */}
            <div className="mt-5 hidden grid-cols-2 gap-3 sm:grid">
              {[second, third].map((p) => (
                <div key={p.label} className="group relative h-16 overflow-hidden rounded-xl">
                  <ImageSlot photo={p} sizes="15rem" className="transition duration-500 group-hover:scale-110" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* any further confirmed stats (e.g. years, faculty) appear here once filled in content.ts */}
        {extraStats.length > 0 && (
          <dl className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {extraStats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse rounded-[1.75rem] bg-surface p-6 ring-1 ring-line">
                <dt className="mt-1 text-sm text-muted">{s.label}</dt>
                <dd className="font-display text-4xl font-bold tracking-tight text-brand">
                  {s.value}
                  <span className="text-secondary">{s.suffix}</span>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
