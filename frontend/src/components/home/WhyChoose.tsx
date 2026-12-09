import Image from "next/image";
import Link from "next/link";
import { courses, heroResults, reasons } from "@/lib/content";
import { Eyebrow } from "../Eyebrow";
import { ArrowRightIcon, BriefcaseIcon, GlobeIcon, TargetIcon, UsersIcon } from "../icons";
import { CountUp } from "./CountUp";

const pad = (n: number) => String(n).padStart(2, "0");

/** Shared look of the light reason tiles (01, 02). */
const lightTile =
  "group flex flex-col justify-between rounded-[1.75rem] bg-surface p-6 ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_24px_50px_-28px_rgba(31,99,210,0.45)] hover:ring-secondary/40 sm:p-7";

function TileHead({ i, Icon, tone = "light" }: { i: number; Icon: typeof TargetIcon; tone?: "light" | "dark" }) {
  return (
    <div className="flex items-start justify-between">
      <span
        className={`grid h-12 w-12 place-items-center rounded-2xl transition duration-300 ${
          tone === "light"
            ? "bg-white text-secondary ring-1 ring-line group-hover:bg-secondary group-hover:text-white group-hover:ring-secondary"
            : "bg-white/15 text-white ring-1 ring-white/20 group-hover:bg-accent group-hover:text-brand-dark"
        }`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className={`font-display text-sm font-semibold ${tone === "light" ? "text-muted/60" : "text-white/50"}`}>
        {pad(i + 1)}
      </span>
    </div>
  );
}

function TileText({ i, tone = "light" }: { i: number; tone?: "light" | "dark" }) {
  return (
    <div className="mt-10">
      <h3 className={`font-display text-xl font-semibold ${tone === "light" ? "text-ink" : "text-white"}`}>
        {reasons[i].title}
      </h3>
      <p className={`mt-2 text-sm leading-relaxed ${tone === "light" ? "text-muted" : "text-white/75"}`}>
        {reasons[i].body}
      </p>
    </div>
  );
}

/**
 * "Why Choose Capitus" — bento grid.
 * Desktop (3 columns × 3 rows):
 *   [01]        [ photo + heading ]  [02]
 *   [numbers]   [ photo + heading ]  [03 tall, blue]
 *   [04 wide, navy, with qualifications ]  [03]
 * Phone / tablet: the photo tile first, then the tiles stacked (two per row on tablets).
 */
export function WhyChoose() {
  return (
    <section id="why-capitus" aria-labelledby="why-title" className="pb-12 sm:pb-16 lg:pb-20">
      <ul className="mx-auto grid w-full gap-4 px-8 sm:grid-cols-2 sm:px-14 lg:grid-cols-3 lg:grid-rows-[minmax(15rem,auto)_minmax(15rem,auto)_auto] lg:px-16">
        {/* photo + heading */}
        <li className="group relative isolate min-h-[30rem] overflow-hidden rounded-[1.75rem] bg-linear-to-br from-secondary via-brand to-brand-dark text-white sm:col-span-2 lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div aria-hidden className="bg-grid-light absolute inset-0 -z-10" />
          <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-secondary-light/40 blur-3xl" />
          <Image
            src="/images/hero-student.webp"
            alt="Smiling young professional in a black blazer with arms crossed"
            width={838}
            height={1081}
            sizes="(min-width: 1024px) 30vw, 80vw"
            className="absolute bottom-0 left-1/2 h-[60%] w-auto max-w-none origin-bottom -translate-x-1/2 transition duration-700 group-hover:scale-[1.03] lg:h-[62%]"
          />
          <div className="relative p-6 text-center sm:p-8">
            <div className="flex justify-center">
              <Eyebrow tone="dark">Why Capitus</Eyebrow>
            </div>
            <h2 id="why-title" className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Why Choose <span className="text-accent">Capitus?</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xs text-sm text-white/75">
              Industry-focused education, expert mentorship and a career-oriented approach — all under one roof in
              Calicut.
            </p>
          </div>
          <Link
            href="#contact"
            className="absolute bottom-5 left-1/2 inline-flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full bg-white py-1.5 pl-5 pr-1.5 text-sm font-semibold text-ink shadow-xl transition hover:bg-accent"
          >
            Talk to a counsellor
            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-white">
              <ArrowRightIcon className="h-4 w-4" />
            </span>
          </Link>
        </li>

        {/* 01 */}
        <li className={`${lightTile} lg:col-start-1 lg:row-start-1`}>
          <TileHead i={0} Icon={TargetIcon} />
          <TileText i={0} />
        </li>

        {/* 02 */}
        <li className={`${lightTile} lg:col-start-3 lg:row-start-1`}>
          <TileHead i={1} Icon={UsersIcon} />
          <TileText i={1} />
        </li>

        {/* numbers */}
        <li className="flex flex-col justify-between rounded-[1.75rem] bg-accent p-6 text-brand-dark transition duration-300 hover:-translate-y-1 sm:p-7 lg:col-start-1 lg:row-start-2">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-dark/70">Results that speak</p>
          <dl className="mt-8 grid grid-cols-2 gap-4">
            {heroResults.map((r, i) => (
              <div key={r.label} className={`flex flex-col-reverse ${i ? "border-l border-brand-dark/15 pl-4" : ""}`}>
                <dt className="mt-1 text-sm text-brand-dark/70">{r.label}</dt>
                <dd className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                  <CountUp to={Number(r.value)} delay={i * 200} />
                  {r.suffix}
                </dd>
              </div>
            ))}
          </dl>
        </li>

        {/* 03 tall, blue */}
        <li className="group relative isolate flex flex-col justify-between overflow-hidden rounded-[1.75rem] bg-secondary p-6 text-white transition duration-300 hover:-translate-y-1 sm:p-7 lg:col-start-3 lg:row-span-2 lg:row-start-2">
          <div aria-hidden className="bg-grid-light absolute inset-0 -z-10 opacity-70" />
          <div aria-hidden className="absolute -bottom-16 -right-16 -z-10 h-56 w-56 rounded-full bg-secondary-light/60 blur-3xl" />
          <TileHead i={2} Icon={BriefcaseIcon} tone="dark" />
          <TileText i={2} tone="dark" />
        </li>

        {/* 04 wide, navy */}
        <li className="group flex flex-col justify-between rounded-[1.75rem] bg-brand p-6 text-white transition duration-300 hover:-translate-y-1 sm:col-span-2 sm:p-7 lg:col-span-2 lg:col-start-1 lg:row-start-3">
          <TileHead i={3} Icon={GlobeIcon} tone="dark" />
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="lg:max-w-md">
            <TileText i={3} tone="dark" />
          </div>
          <div className="flex flex-wrap gap-2 lg:max-w-xs lg:justify-end">
            {courses
              .filter((c) => c.slug !== "short-term-accounting")
              .map((c) => (
                <Link
                  key={c.slug}
                  href={`/courses/${c.slug}`}
                  className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium ring-1 ring-white/20 transition hover:bg-accent hover:text-brand-dark hover:ring-accent"
                >
                  {c.title.replace(" Coaching", "").replace("Chartered Accountancy (CA)", "CA")}
                </Link>
              ))}
          </div>
          </div>
        </li>
      </ul>
    </section>
  );
}
