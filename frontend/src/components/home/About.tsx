import Link from "next/link";
import { getContact, getCourses, getResults } from "@/lib/cms";
import { aboutCopy, heroStats, photos } from "@/lib/content";
import { site } from "@/lib/site";
import { Eyebrow } from "../Eyebrow";
import { ArrowRightIcon, BookIcon, ChartIcon, PhoneIcon, ShieldCheckIcon, UsersIcon } from "../icons";
import { ImageSlot } from "../ImageSlot";
import { CountUp } from "./CountUp";

const isReady = (v: string) => !v.startsWith("[");

const find = <T extends { label: string }>(list: T[], label: string) => list.find((x) => x.label === label);
const tracks = find(heroStats, "Professional course tracks");

/** Key figures — only numbers the client has confirmed (placeholders such as [YEARS] are skipped). */
const keyFigures = ({ students, success }: Awaited<ReturnType<typeof getResults>>) => [
  { icon: UsersIcon, value: students.value, count: Number(students.value), suffix: students.suffix, label: "Students mentored" },
  { icon: ChartIcon, value: success.value, count: Number(success.value), suffix: success.suffix, label: "Success rate" },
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
  const contact = await getContact();
  const [main] = photos.intro;
  const [{ professional, shortTerm }, results] = await Promise.all([getCourses(), getResults()]);
  const figures = keyFigures(results);
  const programmes = [
    ...professional.map((c) => ({ key: c.slug, href: `/courses/${c.slug}`, title: c.title })),
    ...(shortTerm.length > 0
      ? [{ key: "short-term", href: "/courses/short-term", title: "Short-term Accounting Courses" }]
      : []),
  ];
  const words = aboutCopy.statement.split(" ");

  return (
    <section id="about" aria-labelledby="about-title" className="relative pb-12 pt-6 sm:pb-16 sm:pt-10 lg:pb-20">
      <div className="mx-auto w-full px-4 sm:px-14 lg:px-16">
        {/* 1 ── statement */}
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-3">
            <Eyebrow>About Capitus</Eyebrow>
            <h2 id="about-title" className="mt-4 font-sans text-[1.35rem] font-semibold leading-[1.25] tracking-[-0.015em] text-ink sm:text-[1.6rem] lg:mt-5 lg:max-w-72 lg:text-[1.75rem]">
              Shaping the future of finance &amp; accounting professionals
            </h2>
          </div>
          <p
            data-no-reveal
            className="scroll-words font-statement text-lg font-normal leading-[1.6] tracking-[-0.015em] text-ink sm:text-xl sm:leading-[1.55] lg:col-span-9 lg:pt-8 lg:text-[1.6rem]"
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
          <div data-reveal="photo" className="relative h-80 overflow-hidden rounded-card sm:h-[28rem] lg:col-span-6 lg:h-auto lg:min-h-[32rem]">
            <div className="absolute inset-0">
              <ImageSlot photo={main} sizes="(min-width: 1024px) 50vw, 100vw" />
            </div>
            <div aria-hidden className="absolute inset-0 bg-linear-to-t from-brand-dark/60 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center gap-3 rounded-inner bg-white/15 p-3 pr-5 text-white ring-1 ring-white/25 backdrop-blur-md sm:right-auto">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-inner bg-white text-secondary">
                <ShieldCheckIcon className="h-6 w-6" />
              </span>
              <span className="leading-tight">
                <span className="block font-semibold">{site.certification}</span>
                <span className="block text-xs text-white/75">Quality management system</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col lg:col-span-6">
            <p data-reveal="soft" className="leading-relaxed text-muted">
              {aboutCopy.detail}
            </p>

            <ol aria-label="Programmes we coach" className="mt-8 border-b border-line">
              {programmes.map((c, i) => (
                <li key={c.key} data-reveal className="border-t border-line transition-colors duration-300 hover:border-secondary">
                  <Link href={c.href} className="group flex items-center gap-5 py-4 sm:py-[1.1rem]">
                  <span className="w-6 shrink-0 font-display text-sm font-semibold tabular-nums text-secondary">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 font-sans text-lg font-semibold tracking-[-0.01em] text-ink transition-transform duration-300 group-hover:translate-x-1.5 sm:text-xl">
                    {c.title}
                  </span>
                  <span
                    aria-hidden
                    className="grid h-9 w-9 place-items-center rounded-inner bg-brand-soft text-secondary opacity-0 transition duration-300 group-hover:bg-secondary group-hover:text-white group-hover:opacity-100"
                  >
                    <ArrowRightIcon className="h-4 w-4 -rotate-45" />
                  </span>
                  </Link>
                </li>
              ))}
            </ol>

            <div data-reveal className="mt-auto flex flex-col gap-6 pt-9 sm:flex-row sm:items-center sm:gap-8">
              <Link
                href="/courses/professional"
                className="group inline-flex w-fit items-center gap-5 cut bg-brand py-3.5 px-6 font-semibold text-white transition hover:bg-brand-dark glass-btn"
              >
                Explore Courses
                <span aria-hidden className="grid place-items-center transition group-hover:translate-x-0.5">
                  <ArrowRightIcon className="h-4 w-4" />
                </span>
              </Link>
              <a href={`tel:${contact.phone.tel}`} className="group flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-inner bg-brand-soft text-secondary transition group-hover:bg-secondary group-hover:text-white">
                  <PhoneIcon className="h-5 w-5" />
                </span>
                <span className="leading-tight">
                  <span className="block text-xs font-medium uppercase tracking-wider text-muted">Talk to a counsellor</span>
                  <span className="block font-sans text-lg font-semibold text-ink group-hover:text-secondary">
                    {contact.phone.display}
                  </span>
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* 3 ── key figures: one slim bar, four in a row (2 × 2 on phones) */}
        <ul className="mt-10 grid grid-cols-2 overflow-hidden rounded-card bg-surface ring-1 ring-line sm:mt-12 lg:grid-cols-4">
          {figures.map((f, i) => (
            <li
              key={f.label}
              className={`group flex items-center gap-3 p-4 transition-colors duration-300 hover:bg-white sm:gap-4 sm:p-6 ${
                i % 2 === 0 ? "border-r border-line" : ""
              } ${i < 2 ? "border-b border-line lg:border-b-0" : ""} ${i === 1 ? "lg:border-r" : ""}`}
            >
              <span
                aria-hidden
                className="grid h-10 w-10 shrink-0 place-items-center rounded-inner bg-white text-secondary ring-1 ring-line transition duration-300 group-hover:bg-secondary group-hover:text-white group-hover:ring-secondary sm:h-12 sm:w-12"
              >
                <f.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-3xl font-light tracking-tight text-brand sm:text-4xl">
                  {f.count ? <CountUp to={f.count} delay={i * 150} /> : f.value}
                  <span className="text-secondary">{f.suffix}</span>
                </p>
                <p className="text-xs text-muted sm:text-sm">{f.label}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
