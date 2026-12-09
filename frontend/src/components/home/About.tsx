import Link from "next/link";
import { getCourses } from "@/lib/cms";
import { heroResults, heroStats, photos } from "@/lib/content";
import { site } from "@/lib/site";
import { Eyebrow } from "../Eyebrow";
import { ArrowRightIcon, BookIcon, ChartIcon, PhoneIcon, ShieldCheckIcon, UsersIcon } from "../icons";
import { ImageSlot } from "../ImageSlot";
import { CountUp } from "./CountUp";

/** Approved "Who we are" copy, verbatim. */
const STATEMENT =
  "At Capitus Global Business School, we are committed to shaping the future of aspiring finance and accounting professionals through industry-focused education and expert mentorship. Recognized as the Best CA, CMA (USA & IND), ACCA Institute in Calicut, Kerala, Capitus has become a trusted destination for students seeking globally recognized professional accounting qualifications.";
const DETAIL =
  "With a strong academic foundation and a career-oriented approach, Capitus offers comprehensive coaching for prestigious courses, including Chartered Accountancy (CA), Association of Chartered Certified Accountants (ACCA), Certified Management Accountant CMA, CMA USA, and CMA IND. In addition, we provide specialized short-term accounting courses designed to help students and job seekers build practical accounting skills and improve career opportunities in today's competitive market.";

const isReady = (v: string) => !v.startsWith("[");

const find = <T extends { label: string }>(list: T[], label: string) => list.find((x) => x.label === label);
const students = find(heroStats, "Students mentored");
const success = find(heroResults, "Success Rate");
const tracks = find(heroStats, "Professional course tracks");

/** Key figures — only numbers the client has confirmed (placeholders such as [YEARS] are skipped). */
const figures = [
  students && { icon: UsersIcon, value: students.value, count: Number(students.value), suffix: students.suffix, label: "Students mentored" },
  success && { icon: ChartIcon, value: success.value, count: Number(success.value), suffix: success.suffix, label: "Success rate" },
  tracks && { icon: BookIcon, value: tracks.value, count: 0, suffix: tracks.suffix, label: "Professional course tracks" },
  { icon: ShieldCheckIcon, value: "ISO", count: 0, suffix: "", label: "9001:2015 certified" },
].filter((f): f is NonNullable<typeof f> => Boolean(f) && isReady(f!.value));

/**
 * "About Capitus", editorial layout:
 *  1. statement — the approved intro set large; its words light up one by one as it scrolls through the
 *     viewport (CSS scroll-driven animation, see .scroll-words in globals.css; static text where unsupported)
 *  2. photo (parallax) with ISO glass card · detail copy + numbered programme links + CTAs
 *  3. key figures — slim bar, four in a row
 */
export async function About() {
  const [main] = photos.intro;
  const { professional, shortTerm } = await getCourses();
  const programmes = [
    ...professional.map((c) => ({ key: c.slug, href: `/courses/${c.slug}`, title: c.title })),
    ...(shortTerm.length > 0
      ? [{ key: "short-term", href: "/courses/short-term", title: "Short-term Accounting Courses" }]
      : []),
  ];
  const words = STATEMENT.split(" ");

  return (
    <section id="about" aria-labelledby="about-title" className="relative pb-12 pt-6 sm:pb-16 sm:pt-10 lg:pb-20">
      <div className="mx-auto w-full px-8 sm:px-14 lg:px-16">
        {/* 1 ── statement */}
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-3">
            <Eyebrow>About Capitus</Eyebrow>
            <h2 id="about-title" className="mt-4 font-display text-lg font-semibold text-ink lg:mt-5 lg:max-w-56">
              Shaping the future of finance &amp; accounting professionals
            </h2>
          </div>
          <p
            data-no-reveal
            className="scroll-words font-display text-xl font-medium leading-[1.45] tracking-[-0.01em] text-ink sm:text-2xl sm:leading-[1.4] lg:col-span-9 lg:text-[1.8rem]"
          >
            {words.map((w, i) => (
              <span key={i} style={{ "--p": (i / words.length).toFixed(3) } as React.CSSProperties}>
                {w}{" "}
              </span>
            ))}
          </p>
        </div>

        {/* 2 ── photo + detail */}
        <div className="mt-12 grid items-stretch gap-10 sm:mt-14 lg:grid-cols-12 lg:gap-14">
          <div data-reveal="clip" className="relative h-80 overflow-hidden rounded-[2rem] sm:h-[28rem] lg:col-span-6 lg:h-auto lg:min-h-[32rem]">
            {/* taller than the frame so it can drift (parallax) */}
            <div data-parallax="0.1" className="absolute inset-x-0 -inset-y-[12%]">
              <ImageSlot photo={main} sizes="(min-width: 1024px) 50vw, 100vw" />
            </div>
            <div aria-hidden className="absolute inset-0 bg-linear-to-t from-brand-dark/60 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center gap-3 rounded-2xl bg-white/15 p-3 pr-5 text-white ring-1 ring-white/25 backdrop-blur-md sm:right-auto">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-secondary">
                <ShieldCheckIcon className="h-6 w-6" />
              </span>
              <span className="leading-tight">
                <span className="block font-semibold">{site.certification}</span>
                <span className="block text-xs text-white/75">Quality management system</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col lg:col-span-6">
            <p data-reveal className="leading-relaxed text-muted">
              {DETAIL}
            </p>

            <ol aria-label="Programmes we coach" className="mt-8 border-b border-line">
              {programmes.map((c, i) => (
                <li key={c.key} data-reveal className="border-t border-line transition-colors duration-300 hover:border-secondary">
                  <Link href={c.href} className="group flex items-center gap-5 py-4 sm:py-[1.1rem]">
                  <span className="font-display text-sm font-semibold tabular-nums text-secondary">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 font-display text-lg font-medium text-ink transition-transform duration-300 group-hover:translate-x-1.5 sm:text-xl">
                    {c.title}
                  </span>
                  <span
                    aria-hidden
                    className="grid h-9 w-9 place-items-center rounded-full bg-brand-soft text-secondary opacity-0 transition duration-300 group-hover:bg-secondary group-hover:text-white group-hover:opacity-100"
                  >
                    <ArrowRightIcon className="h-4 w-4 -rotate-45" />
                  </span>
                  </Link>
                </li>
              ))}
            </ol>

            <div data-reveal className="mt-auto flex flex-col gap-6 pt-9 sm:flex-row sm:items-center sm:gap-8">
              <Link
                href="#courses"
                className="group inline-flex w-fit items-center gap-5 rounded-full bg-brand py-1.5 pl-6 pr-1.5 font-semibold text-white transition hover:bg-brand-dark"
              >
                Explore Courses
                <span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-brand-dark transition group-hover:translate-x-0.5">
                  <ArrowRightIcon className="h-4 w-4" />
                </span>
              </Link>
              <a href={`tel:${site.phone.tel}`} className="group flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-secondary transition group-hover:bg-secondary group-hover:text-white">
                  <PhoneIcon className="h-5 w-5" />
                </span>
                <span className="leading-tight">
                  <span className="block text-xs font-medium uppercase tracking-wider text-muted">Talk to a counsellor</span>
                  <span className="block font-display text-lg font-semibold text-ink group-hover:text-secondary">
                    {site.phone.display}
                  </span>
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* 3 ── key figures: one slim bar, four in a row (2 × 2 on phones) */}
        <dl className="mt-10 grid grid-cols-2 overflow-hidden rounded-[1.5rem] bg-surface ring-1 ring-line sm:mt-12 lg:grid-cols-4">
          {figures.map((f, i) => (
            <div
              key={f.label}
              className={`group flex items-center gap-3 p-4 transition-colors duration-300 hover:bg-white sm:gap-4 sm:p-6 ${
                i % 2 === 0 ? "border-r border-line" : ""
              } ${i < 2 ? "border-b border-line lg:border-b-0" : ""} ${i === 1 ? "lg:border-r" : ""}`}
            >
              <span
                aria-hidden
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-secondary ring-1 ring-line transition duration-300 group-hover:bg-secondary group-hover:text-white group-hover:ring-secondary sm:h-12 sm:w-12"
              >
                <f.icon className="h-5 w-5" />
              </span>
              <div className="flex min-w-0 flex-col-reverse">
                <dt className="text-xs text-muted sm:text-sm">{f.label}</dt>
                <dd className="font-display text-2xl font-semibold tracking-tight text-brand sm:text-3xl">
                  {f.count ? <CountUp to={f.count} delay={i * 150} /> : f.value}
                  <span className="text-secondary">{f.suffix}</span>
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
