import Image from "next/image";
import Link from "next/link";
import { getCourses, getResults } from "@/lib/cms";
import { reasons } from "@/lib/content";
import { Eyebrow } from "../Eyebrow";
import { sectionTitle } from "../SectionHead";
import { ArrowRightIcon, BriefcaseIcon, GlobeIcon, TargetIcon, UsersIcon } from "../icons";
import { Chamfer, DarkGlow } from "../ui";
import { CountUp } from "./CountUp";
import { PHOTO_QUALITY } from "@/lib/images";

const pad = (n: number) => String(n).padStart(2, "0");

type Tone = "glass" | "blue" | "white";

/** Reason tiles on the dark panel: frosted glass (01, 02), logo blue (03) or white (04, like the hero's CTA bar). */
const tileTone: Record<Tone, string> = {
  glass: "glass rounded-card bg-white/[0.04] text-white ring-1 ring-white/10 hover:bg-white/[0.08]",
  blue: "glass rounded-card bg-secondary/75 text-white",
  white: "glass rounded-card bg-white/80 text-ink",
};

function TileHead({ i, Icon, tone }: { i: number; Icon: typeof TargetIcon; tone: Tone }) {
  return (
    <div className="flex items-start justify-between">
      <span
        className={`relative isolate grid h-12 w-12 place-items-center ${tone === "white" ? "text-white" : "text-brand-dark"}`}
      >
        <Chamfer className={tone === "white" ? "bg-brand" : "bg-accent"} size={10} />
        <Icon className="h-5 w-5" />
      </span>
      <span className={`font-display text-sm font-semibold ${tone === "white" ? "text-muted" : "text-white/50"}`}>/ {pad(i + 1)} /</span>
    </div>
  );
}

function TileText({ i, tone }: { i: number; tone: Tone }) {
  return (
    <div className="mt-8 sm:mt-10">
      <h3 className="font-display text-xl font-semibold">{reasons[i].title}</h3>
      <p className={`mt-2 text-sm leading-relaxed ${tone === "white" ? "text-muted" : "text-white/70"}`}>{reasons[i].body}</p>
    </div>
  );
}

/**
 * "Why Choose Capitus" — a dark navy panel in the hero's style (blue glow, light arcs, guide lines) holding a
 * bento grid. Desktop (3 columns × 3 rows):
 *   [01 glass]   [ portrait + heading ]  [02 glass]
 *   [lime 80%]   [ portrait + heading ]  [03 blue, tall]
 *   [04 white, wide, with qualifications ] [03]
 * Phone / tablet: the portrait tile first, then the tiles stacked (two per row on tablets).
 */
export async function WhyChoose() {
  const [{ professional }, { students, success }] = await Promise.all([getCourses(), getResults()]);
  return (
    <section id="why-capitus" aria-labelledby="why-title" className="pb-12 sm:px-4 sm:pb-16 lg:pb-20">
      <div className="relative isolate overflow-hidden bg-brand-dark sm:rounded-card px-4 py-12 text-white sm:px-10 sm:py-16 lg:px-12 lg:py-20">
        <DarkGlow />
        {/* guide lines */}
        <div aria-hidden className="absolute inset-x-0 top-10 -z-10 hidden h-px bg-white/10 sm:block" />
        <div aria-hidden className="absolute inset-y-0 left-10 -z-10 hidden w-px bg-white/10 lg:block" />

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-[minmax(15rem,auto)_minmax(15rem,auto)_auto]">
          {/* portrait + heading */}
          <li className="group relative isolate flex min-h-[28rem] flex-col overflow-hidden rounded-card bg-linear-to-b from-secondary/30 via-brand/60 to-brand-dark ring-1 ring-white/10 sm:col-span-2 sm:min-h-[30rem] lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-secondary-light/40 blur-3xl" />
            <div className="relative p-6 text-center sm:p-8">
              <div className="flex justify-center">
                <Eyebrow tone="dark">Why Capitus</Eyebrow>
              </div>
              <h2 id="why-title" className={`title-light mt-4 ${sectionTitle} lg:text-[2.05rem]`}>
                Why choose <span className="text-accent">Capitus?</span>
              </h2>
              <p className="mx-auto mt-4 max-w-xs text-sm text-white/70">
                Industry-focused education, expert mentorship and a career-oriented approach — all under one roof in
                Calicut.
              </p>
            </div>
            {/* the photo fills only the space left under the text, so the two can never overlap */}
            <div className="relative min-h-[19rem] flex-1 sm:min-h-[21rem]">
              <Image quality={PHOTO_QUALITY}
                src="/images/hero-student.webp"
                alt="Smiling young professional in a black blazer with arms crossed"
                width={838}
                height={1081}
                sizes="(min-width: 1024px) 30vw, 80vw"
                className="absolute bottom-0 left-1/2 h-full w-auto max-w-none origin-bottom -translate-x-1/2 transition duration-700 group-hover:scale-[1.03]"
              />
            </div>
            <Link
              href="/contact"
              className="group/btn absolute bottom-5 left-1/2 isolate inline-flex -translate-x-1/2 items-center gap-3 whitespace-nowrap px-6 py-3.5 text-sm font-semibold text-ink"
            >
              <Chamfer className="bg-white group-hover/btn:bg-accent glass-btn" />
              Talk to a counsellor
              <ArrowRightIcon className="h-4 w-4 -rotate-45 transition group-hover/btn:rotate-0" />
            </Link>
          </li>

          {/* 01 */}
          <li className={`group flex flex-col justify-between p-6 transition duration-300 sm:p-7 lg:col-start-1 lg:row-start-1 ${tileTone.glass}`}>
            <TileHead i={0} Icon={TargetIcon} tone="glass" />
            <TileText i={0} tone="glass" />
          </li>

          {/* 02 */}
          <li className={`group flex flex-col justify-between p-6 transition duration-300 sm:p-7 lg:col-start-3 lg:row-start-1 ${tileTone.glass}`}>
            <TileHead i={1} Icon={UsersIcon} tone="glass" />
            <TileText i={1} tone="glass" />
          </li>

          {/* numbers (lime, like the hero's results card) */}
          <li className="glass flex flex-col justify-between rounded-card bg-accent/85 p-6 text-brand-dark sm:p-7 lg:col-start-1 lg:row-start-2">
            <p className="font-display text-sm font-semibold">/ Results that speak /</p>
            <dl className="mt-8 grid grid-cols-2 gap-4">
              {[students, success].map((r, i) => (
                <div key={r.label} className={`flex flex-col-reverse ${i ? "border-l border-brand-dark/15 pl-4" : ""}`}>
                  <dt className="mt-1 text-sm text-brand-dark/70">{r.label}</dt>
                  <dd className="font-display text-5xl font-light tracking-tight sm:text-6xl">
                    <CountUp to={Number(r.value)} delay={i * 200} />
                    {r.suffix}
                  </dd>
                </div>
              ))}
            </dl>
          </li>

          {/* 03 tall, blue */}
          <li className={`group relative isolate flex flex-col justify-between overflow-hidden p-6 sm:p-7 lg:col-start-3 lg:row-span-2 lg:row-start-2 ${tileTone.blue}`}>
            <div aria-hidden className="absolute -bottom-16 -right-16 -z-10 h-56 w-56 rounded-full bg-secondary-light/60 blur-3xl" />
            <TileHead i={2} Icon={BriefcaseIcon} tone="blue" />
            <TileText i={2} tone="blue" />
          </li>

          {/* 04 wide, white */}
          <li className={`group flex flex-col justify-between p-6 sm:col-span-2 sm:p-7 lg:col-span-2 lg:col-start-1 lg:row-start-3 ${tileTone.white}`}>
            <TileHead i={3} Icon={GlobeIcon} tone="white" />
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="lg:max-w-md">
                <TileText i={3} tone="white" />
              </div>
              <div className="flex flex-wrap gap-2 lg:max-w-xs lg:justify-end">
                {professional.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/courses/${c.slug}`}
                    className="cut bg-surface px-4 py-2 text-sm font-semibold text-ink transition [--cut:8px] hover:bg-brand hover:text-white glass-btn"
                  >
                    {c.shortTitle}
                  </Link>
                ))}
              </div>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}
