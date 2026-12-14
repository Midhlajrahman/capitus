import Image from "next/image";
import Link from "next/link";
import { getCourses, getResults, getStrengths } from "@/lib/cms";
import { aboutCopy, heroStats, photos, recognitions } from "@/lib/content";
import { Eyebrow } from "../Eyebrow";
import { ImageSlot } from "../ImageSlot";
import {
  ArrowRightIcon,
  AwardIcon,
  BookIcon,
  CalculatorIcon,
  ChartIcon,
  GlobeIcon,
  ShieldCheckIcon,
  TargetIcon,
  UsersIcon,
} from "../icons";
import { PHOTO_QUALITY } from "@/lib/images";

/**
 * Sections of the About page. Deliberately different from the home page (no bento tiles or cards): an editorial
 * statement with a photo row, mission/vision as large rows, a numbered index of strengths, recognition and a course list. All copy is approved
 * (capitus.in) or comes from the admin; figures are only those the client has confirmed.
 */

const wrap = "mx-auto w-full px-4 sm:px-14 lg:px-16";
const band = "py-8 sm:py-10 lg:py-12";

const confirmed = (v: string) => !v.startsWith("[");
const figure = (list: { value: string; suffix: string; label: string }[], label: string) =>
  list.find((x) => x.label === label && confirmed(x.value));

/** Confirmed key figures only (placeholders such as [FACULTY] are skipped). */
const keyFigures = ({ students, success }: Awaited<ReturnType<typeof getResults>>) => [
  { f: students, label: "Students mentored" },
  { f: success, label: "Success rate" },
  { f: figure(heroStats, "Professional course tracks"), label: "Professional course tracks" },
].flatMap(({ f, label }) => (f ? [{ value: f.value, suffix: f.suffix, label }] : []));

const strengthIcons = {
  chart: ChartIcon,
  users: UsersIcon,
  calculator: CalculatorIcon,
  book: BookIcon,
  target: TargetIcon,
  globe: GlobeIcon,
} as const;

/** The approved statement's first sentence, shown large, with its key phrase in the brand colour. */
const [LEAD, ...REST] = aboutCopy.statement.split(/(?<=\.)\s+/);
const LEAD_HIGHLIGHT = "industry-focused education and expert mentorship";
const pad = (n: number) => String(n).padStart(2, "0");

function Lead() {
  const at = LEAD.indexOf(LEAD_HIGHLIGHT);
  if (at < 0) return <>{LEAD}</>;
  return (
    <>
      {LEAD.slice(0, at)}
      <span className="text-secondary">{LEAD_HIGHLIGHT}</span>
      {LEAD.slice(at + LEAD_HIGHLIGHT.length)}
    </>
  );
}

/**
 * "Who we are": a large editorial statement, three photos of different sizes (the first with the two
 * credentials), then the rest of the approved text beside the key figures in a ruled row.
 */
export async function Story() {
  const [p1, p2, p3] = photos.intro;
  const [hock, iso] = [recognitions.find((r) => r.icon === "globe"), recognitions.find((r) => r.icon === "shield")];

  // The three confirmed figures, plus the HOCK partnership year as the 4th (already stated in the badge above).
  // Once the faculty number is confirmed, add it to keyFigures and delete the HOCK entry here.
  const confirmedFigures = keyFigures(await getResults());
  const figures = [
    ...confirmedFigures,
    ...(hock && confirmedFigures.length < 4 ? [{ value: "2024", suffix: "", label: "HOCK partner since" }] : []),
  ];

  return (
    <section aria-labelledby="story-title" className={`glass-stage ${wrap} ${band}`}>
      {/* 1. statement */}
      <div className="max-w-5xl">
        <Eyebrow>Who we are</Eyebrow>
        <h2 id="story-title" className="sr-only">
          Who we are
        </h2>
        <p className="mt-5 font-sans text-xl font-medium leading-[1.35] tracking-[-0.01em] text-ink sm:text-2xl lg:text-[1.9rem]">
          <Lead />
        </p>
      </div>

      {/* 2. collage */}
      <div className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-12 lg:gap-5">
        {/* hero photo, spans both rows on desktop */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-card lg:col-span-7 lg:row-span-2 lg:aspect-auto lg:min-h-[34rem]">
          <ImageSlot photo={p1} sizes="(min-width: 1024px) 58vw, 100vw" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-brand-dark/55 to-transparent" />
          <ul className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2 sm:bottom-6 sm:left-6">
            {iso && (
              <li className="inline-flex items-center gap-2 rounded-full bg-white/95 py-1.5 pl-1.5 pr-3.5 text-xs font-semibold text-ink shadow-sm sm:text-sm">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-brand text-white sm:h-7 sm:w-7">
                  <ShieldCheckIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
                {iso.title}
              </li>
            )}
            {hock && (
              <li className="inline-flex items-center gap-2 rounded-full bg-white/95 py-1.5 pl-1.5 pr-3.5 text-xs font-semibold text-ink shadow-sm sm:text-sm">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-brand sm:h-7 sm:w-7">
                  <AwardIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
                HOCK partner since 2024
              </li>
            )}
          </ul>
        </div>

        {/* rest of the approved text, in a soft panel */}
        <div className="flex flex-col justify-center gap-4 glass rounded-card bg-brand-soft/55 p-6 sm:p-8 lg:col-span-5">
          {REST.length > 0 && <p className="text-lg leading-relaxed text-ink">{REST.join(" ")}</p>}
          <p className="leading-relaxed text-muted">{aboutCopy.detail}</p>
        </div>

        {/* two supporting photos, same size */}
        {(p2 || p3) && (
          <div className="grid grid-cols-2 gap-4 lg:col-span-5 lg:gap-5">
            {p2 && (
              <div
                className={`relative overflow-hidden rounded-card ${p3 ? "aspect-[4/5]" : "col-span-2 aspect-[16/10]"}`}
              >
                <ImageSlot photo={p2} sizes="(min-width: 1024px) 21vw, 50vw" />
              </div>
            )}
            {p3 && (
              <div className="relative aspect-[4/5] overflow-hidden rounded-card">
                <ImageSlot photo={p3} sizes="(min-width: 1024px) 21vw, 50vw" />
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. key figures: an open row on the page background, ruled above and below (no card) */}
      {figures.length > 0 && (
        <dl className="mt-10 grid grid-cols-2 border-y border-line lg:mt-14 lg:grid-cols-4">
          {figures.map((x, i) => (
            <div
              key={x.label}
              className={`flex flex-col px-5 py-6 sm:px-8 sm:py-9 lg:border-t-0 ${i % 2 === 1 ? "border-l border-line" : ""} ${
                i >= 2 ? "border-t border-line" : ""
              } ${i > 0 ? "lg:border-l lg:border-line" : ""}`}
            >
              <dt className="mt-2 text-xs leading-snug text-muted sm:text-base">{x.label}</dt>
              <dd className="order-first font-display text-3xl font-semibold tracking-tight text-brand sm:text-5xl">
                {x.value}
                <span className="text-secondary">{x.suffix}</span>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

/** Mission and vision: one soft panel, each statement as a large editorial row. */
export function MissionVision() {
  const items = [
    { label: "Our mission", text: aboutCopy.mission, Icon: TargetIcon },
    { label: "Our vision", text: aboutCopy.vision, Icon: GlobeIcon },
  ];
  return (
    <section aria-labelledby="mv-title" className="glass-stage mx-auto w-full px-3 sm:px-4">
      <div className="relative isolate overflow-hidden glass rounded-card bg-brand-soft/55 px-6 py-8 sm:px-12 sm:py-10 lg:px-14 lg:py-12">
        <div
          aria-hidden
          className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_60%_80%_at_100%_0%,black,transparent)]"
        />
        <div aria-hidden className="absolute -bottom-24 -left-24 -z-10 hidden h-64 w-64 rounded-full border-[24px] border-white/70 sm:block" />

        <div className="lg:px-2">
          <Eyebrow>Mission &amp; vision</Eyebrow>
          <h2 id="mv-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            What <span className="text-secondary">drives us</span>
          </h2>
        </div>

        <div className="mt-8 divide-y divide-brand/10 border-t border-brand/10 sm:mt-10 lg:px-2">
          {items.map(({ label, text, Icon }, i) => (
            <div key={label} className="grid gap-4 py-8 sm:py-10 lg:grid-cols-12 lg:gap-16">
              <div className="flex items-center gap-3 lg:col-span-4 lg:items-start lg:pt-2">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-secondary ring-1 ring-line">
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-display text-xs font-semibold text-muted">{pad(i + 1)}</span>
                  <h3 className="font-display text-lg font-semibold text-ink">{label}</h3>
                </span>
              </div>
              <p className="font-sans text-xl font-medium leading-[1.35] tracking-[-0.01em] text-ink sm:text-2xl lg:col-span-8 lg:text-[1.9rem]">
                {text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Strengths: a numbered index of all six, the first leading with the confirmed success rate. */
export async function Strengths() {
  const [{ success }, strengths] = await Promise.all([getResults(), getStrengths()]);
  return (
    <section aria-labelledby="strengths-title" className={`${wrap} ${band}`}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Eyebrow>Why Capitus</Eyebrow>
          <h2 id="strengths-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            What sets us <span className="text-secondary">apart</span>
          </h2>
        </div>
        <p className="max-w-md leading-relaxed text-muted">
          The strengths behind every course we teach, from the first class to the final exam.
        </p>
      </div>

      <ol className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-x-12 lg:gap-y-14">
        {strengths.map((s, i) => {
          const Icon = strengthIcons[s.icon];
          const isSuccess = i === 0;
          return (
            <li key={s.title} className="group relative border-t border-line pt-6">
              {/* a short brand-coloured segment on the rule, growing on hover */}
              <span aria-hidden className="absolute -top-px left-0 h-0.5 w-10 bg-secondary transition-all duration-500 group-hover:w-full" />
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-semibold text-muted">{pad(i + 1)}</span>
                <Icon className="h-5 w-5 text-secondary" />
              </div>
              {isSuccess ? (
                <>
                  <p className="mt-5 font-display text-5xl font-semibold leading-none tracking-tight text-brand">
                    {success.value}
                    <span className="text-secondary">{success.suffix}</span>
                  </p>
                  <h3 className="mt-3 font-display text-lg font-semibold text-ink">Proven success rate</h3>
                </>
              ) : (
                <h3 className="mt-5 font-display text-lg font-semibold leading-snug text-ink">{s.title}</h3>
              )}
              <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/**
 * HOCK partnership and ISO certificate: a centred heading, then each certificate shown like a framed
 * document (slightly tilted, straightening on hover) with its details underneath.
 */
export function Recognition() {
  return (
    <section aria-labelledby="recognition-title" className={`glass-stage ${wrap} py-8 sm:py-10 lg:py-12`}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Eyebrow>Recognition</Eyebrow>
          <h2 id="recognition-title" className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Partnered and <span className="text-secondary">certified</span>
          </h2>
        </div>
        <p className="max-w-md leading-relaxed text-muted">
          An international partnership and a certified quality management system stand behind every course.
        </p>
      </div>

      <ul className="mt-8 grid gap-4 lg:mt-10 lg:grid-cols-2 lg:gap-5">
        {recognitions.map((r) => {
          const Icon = r.icon === "shield" ? ShieldCheckIcon : GlobeIcon;
          return (
            <li
              key={r.src}
              className="flex flex-col items-start gap-5 glass rounded-card border border-line bg-white/55 p-5 transition-shadow duration-300 hover:shadow-[0_20px_40px_-28px_rgba(15,23,80,0.45)] sm:flex-row sm:items-center"
            >
              <Image quality={PHOTO_QUALITY}
                src={r.src}
                alt={r.alt}
                width={r.width}
                height={r.height}
                sizes="176px"
                // both certificates (cropped to their frames) share one shape
                className="aspect-[1.9/1] h-auto w-40 shrink-0 rounded-lg object-fill ring-1 ring-line sm:w-44"
              />
              <div className="min-w-0">
                <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft py-1 pl-1 pr-3 text-xs font-semibold text-secondary">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-white">
                    <Icon className="h-3 w-3" />
                  </span>
                  {r.tag}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-ink">{r.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{r.body}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * "What we teach": an index of the courses (titles and summaries from the admin): number, type, large
 * title, summary and an arrow on each row; the row lights up on hover.
 */
export async function Programmes() {
  const { professional, shortTerm } = await getCourses();
  if (professional.length === 0 && shortTerm.length === 0) return null;
  const rows = [
    ...professional.map((c) => ({
      key: c.slug,
      href: `/courses/${c.slug}`,
      kind: "Professional",
      title: c.title,
      text: c.summary,
    })),
    ...(shortTerm.length > 0
      ? [
          {
            key: "short-term",
            href: "/courses/short-term",
            kind: `Short-term · ${shortTerm.length} courses`,
            title: "Short-term accounting courses",
            text: `Job-oriented courses, including ${shortTerm
              .slice(0, 3)
              .map((c) => c.shortTitle)
              .join(", ")}.`,
          },
        ]
      : []),
  ];

  return (
    <section aria-labelledby="programmes-title" className={`${wrap} ${band}`}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Eyebrow>What we teach</Eyebrow>
          <h2 id="programmes-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Courses under <span className="text-secondary">one roof</span>
          </h2>
        </div>
        <p className="max-w-md leading-relaxed text-muted">
          Professional qualifications and job-oriented short-term accounting courses.
        </p>
      </div>

      <ol className="mt-10 border-t border-line lg:mt-12">
        {rows.map((row, i) => (
          <li key={row.key} className="border-b border-line">
            <Link
              href={row.href}
              className="group relative isolate grid grid-cols-[auto_1fr_auto] items-start gap-x-4 gap-y-2 py-6 transition-colors sm:gap-x-6 sm:py-7 lg:grid-cols-12 lg:items-center lg:gap-x-8"
            >
              {/* soft highlight behind the row on hover */}
              <span
                aria-hidden
                className="absolute inset-y-0 -inset-x-4 -z-10 rounded-card bg-brand-soft/70 opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:-inset-x-6"
              />
              <span className="pt-1 font-display text-sm font-semibold text-muted lg:col-span-1 lg:pt-0">{pad(i + 1)}</span>
              <span className="min-w-0 lg:col-span-5">
                <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">{row.kind}</span>
                <span className="mt-1.5 block font-display text-xl font-semibold leading-snug text-ink transition-colors group-hover:text-secondary sm:text-2xl">
                  {row.title}
                </span>
              </span>
              <span className="col-span-2 col-start-2 row-start-2 text-sm leading-relaxed text-muted sm:text-[0.95rem] lg:col-span-5 lg:col-start-auto lg:row-start-auto">
                {row.text}
              </span>
              <span className="col-start-3 row-start-1 grid h-11 w-11 place-items-center justify-self-end rounded-inner border border-line bg-white text-ink transition duration-300 group-hover:-rotate-45 group-hover:border-brand group-hover:bg-brand group-hover:text-white lg:col-span-1 lg:col-start-auto lg:row-start-auto">
                <ArrowRightIcon className="h-4 w-4" />
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
