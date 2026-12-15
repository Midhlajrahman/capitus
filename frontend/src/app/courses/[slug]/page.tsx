import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { PageBanner } from "@/components/PageBanner";
import { EnquiryForm } from "@/components/EnquiryForm";
import {
  CourseSectionNav,
  type CourseSection,
} from "@/components/courses/CourseSectionNav";
import {
  ArrowRightIcon,
  BookIcon,
  CalculatorIcon,
  ChartIcon,
  CheckIcon,
  GlobeIcon,
  PhoneIcon,
  PlusIcon,
  TargetIcon,
  UsersIcon,
  WhatsAppIcon,
} from "@/components/icons";
import { getStrengths,
  courseTypes,
  getCourse,
  getContact,
  getCourses,
  type Course,
  type CourseDetail,
} from "@/lib/cms";
import { recognitions } from "@/lib/content";
import { breadcrumbJsonLd, courseJsonLd, faqJsonLd } from "@/lib/jsonld";
import { shareImages } from "@/lib/seo";
import { site, whatsappHref } from "@/lib/site";
import { PHOTO_QUALITY } from "@/lib/images";

/** Placeholder used only when the backend has no courses at build time (Cache Components needs one param). */
const PLACEHOLDER = "__no-courses__";

/**
 * Always send complete pages: the course text is in its normal place in the HTML, and an unknown address answers 404
 * from the first visit. Courses added after the build are rendered on their first visit, then cached.
 */
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const { professional, shortTerm } = await getCourses();
  const slugs = [...professional, ...shortTerm].map((c) => ({ slug: c.slug }));
  return slugs.length > 0 ? slugs : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({
  params,
}: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound(); // the site's 404 page, with its own title

  const title = course.seoTitle || course.title;
  const description = course.seoDescription || course.summary;
  const path = `/courses/${course.slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    ...(course.indexable ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: site.name,
      title,
      description,
      url: path,
      images: shareImages(course.photo.src ? { url: course.photo.src } : null, course.photo.alt),
    },
  };
}

export default async function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  const { slug } = await params;
  const course = slug === PLACEHOLDER ? null : await getCourse(slug);
  if (!course) notFound();

  const { professional, shortTerm } = await getCourses();
  const sameType = course.type === "professional" ? professional : shortTerm;
  const siblings = sameType.filter((c) => c.slug !== course.slug);
  // the next three in the list, starting again at the top: every course is linked from others, not only the first three
  const at = sameType.findIndex((c) => c.slug === course.slug);
  const related = [...sameType.slice(at + 1), ...sameType.slice(0, Math.max(at, 0))].slice(0, 3);
  const typeInfo = courseTypes[course.type];
  const isProfessional = course.type === "professional";

  const jsonLd = [
    breadcrumbJsonLd([
      { name: typeInfo.label, path: typeInfo.href },
      { name: course.title, path: `/courses/${course.slug}` },
    ]),
    courseJsonLd(course),
    ...(course.faqs.length
      ? [faqJsonLd(course.faqs.map((f) => ({ q: f.question, a: f.answer })))]
      : []),
  ];

  // "Why CA" reads well; long short-term names get a generic label
  const whyLabel =
    course.shortTitle.length <= 14
      ? `Why ${course.shortTitle}`
      : "Why this course";
  const [lead, ...about] =
    course.overview.length > 0 ? course.overview : [course.summary];

  // Only sections with content are rendered, and only those appear in the section links.
  const sections: CourseSection[] = [
    { id: "overview", label: "Overview" },
    ...(course.why.length ? [{ id: "why", label: whyLabel }] : []),
    ...(course.highlights.length
      ? [{ id: "highlights", label: "What you get" }]
      : []),
    ...(course.modules.length ? [{ id: "syllabus", label: "Syllabus" }] : []),
    ...(course.eligibility
      ? [{ id: "eligibility", label: "Who can join" }]
      : []),
    ...(course.faqs.length ? [{ id: "faqs", label: "FAQs" }] : []),
    { id: "why-capitus", label: "Why Capitus" },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageBanner
        crumb={course.shortTitle}
        parents={[{ name: typeInfo.label, href: typeInfo.href }]}
        title={course.title}
        intro={course.summary}
      >
        <BannerFacts course={course} />
      </PageBanner>

      <div className="glass-stage mx-auto grid w-full gap-8 px-4 pb-6 sm:px-14 sm:pb-8 lg:grid-cols-12 lg:gap-14 lg:px-16 lg:pb-10 xl:gap-20">
        <div className="min-w-0 lg:col-span-8">
          {/* section links stay under the floating header while scrolling */}
          <div className="sticky top-[4.6rem] z-30 -mx-4 border-b border-line bg-white/95 px-4 backdrop-blur-md sm:-mx-14 sm:px-14 lg:top-[5.25rem] lg:mx-0 lg:px-0">
            <CourseSectionNav sections={sections} />
          </div>

          <div className="divide-y divide-line">
            <section
              id="overview"
              aria-labelledby="overview-title"
              className={block}
            >
              <Heading id="overview-title">About this course</Heading>
              <p className="mt-5 text-[1.05rem] leading-relaxed text-ink sm:text-lg">
                {lead}
              </p>
              {about.map((p, i) => (
                <p
                  key={i}
                  className="mt-4 whitespace-pre-line leading-relaxed text-muted"
                >
                  {p}
                </p>
              ))}
              <QuickContact course={course} />
            </section>

            {course.why.length > 0 && (
              <section id="why" aria-labelledby="why-title" className={block}>
                <Heading id="why-title">
                  {course.whyTitle || `Why choose ${course.shortTitle}?`}
                </Heading>
                {course.why.map((p, i) => (
                  <p
                    key={i}
                    className={`whitespace-pre-line leading-relaxed ${i === 0 ? "mt-5 text-ink" : "mt-4 text-muted"}`}
                  >
                    {p}
                  </p>
                ))}
              </section>
            )}

            {course.highlights.length > 0 && (
              <section
                id="highlights"
                aria-labelledby="highlights-title"
                className={block}
              >
                <Heading id="highlights-title">What you get</Heading>
                <ul className="mt-5 grid gap-x-10 gap-y-3 sm:grid-cols-2">
                  {course.highlights.map((h) => (
                    <li key={h} className="flex gap-3 leading-snug text-ink">
                      <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-secondary" />
                      {h}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {course.modules.length > 0 && (
              <section
                id="syllabus"
                aria-labelledby="syllabus-title"
                className={block}
              >
                <Heading
                  id="syllabus-title"
                  note={
                    isProfessional
                      ? `${course.modules.length} ${course.modules.length === 1 ? "level" : "levels"}`
                      : `${course.modules.length} ${course.modules.length === 1 ? "module" : "modules"}`
                  }
                >
                  {isProfessional ? "Course structure" : "What you will learn"}
                </Heading>
                <ModuleList modules={course.modules} />
              </section>
            )}

            {course.eligibility && (
              <section
                id="eligibility"
                aria-labelledby="eligibility-title"
                className={block}
              >
                <Heading id="eligibility-title">Who can join</Heading>
                <p className="mt-4 whitespace-pre-line text-[1.05rem] leading-relaxed text-ink sm:text-lg">
                  {course.eligibility}
                </p>
              </section>
            )}

            {course.faqs.length > 0 && (
              <section id="faqs" aria-labelledby="faqs-title" className={block}>
                <Heading id="faqs-title">Frequently asked questions</Heading>
                <div className="mt-4 divide-y divide-line border-b border-line">
                  {course.faqs.map((f, i) => (
                    <details
                      key={f.question}
                      name="course-faq"
                      open={i === 0}
                      className="faq-item group"
                    >
                      <summary className="flex cursor-pointer list-none items-start gap-4 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary">
                        <h3 className="flex-1 font-semibold leading-snug text-ink">
                          {f.question}
                        </h3>
                        <PlusIcon
                          aria-hidden
                          className="mt-0.5 h-5 w-5 shrink-0 text-muted transition duration-300 group-open:rotate-45 group-open:text-ink"
                        />
                      </summary>
                      <div className="whitespace-pre-line pb-5 pr-9 leading-relaxed text-muted">
                        {f.answer}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* phones: the form closes the course content (desktop: in the sidebar) */}
          <div className="pt-2 lg:hidden">
            <EnquiryCard course={course} />
          </div>
        </div>

        <aside
          aria-label="Enquire about this course"
          className="hidden lg:col-span-4 lg:block"
        >
          <div className="lg:pt-6 lg:[@media(min-height:42rem)]:sticky lg:[@media(min-height:42rem)]:top-24">
            <EnquiryCard course={course} />
          </div>
        </aside>
      </div>

      <WhatMakesUsSpecial />
      <Recognition />

      {related.length > 0 && (
        <section
          aria-labelledby="related-courses"
          className="border-t border-line"
        >
          <div className={`${wide} ${band}`}>
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <SectionIntro
                id="related-courses"
                title={
                  isProfessional
                    ? "Other professional courses"
                    : "More short-term courses"
                }
                intro={typeInfo.blurb}
              />
              {siblings.length > related.length && (
                <Link
                  href={typeInfo.href}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary underline-offset-4 hover:underline"
                >
                  View all {siblings.length + 1} courses{" "}
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              )}
            </div>
            <ul
              data-lenis-prevent-horizontal
              className="-mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3"
            >
              {related.map((c) => (
                <RelatedCard key={c.id} c={c} />
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

/** Spacing for the sections in the main column (separated by hairlines). */
const block = "scroll-mt-36 py-7 sm:py-9";

function Heading({
  id,
  note,
  children,
}: {
  id: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2
        id={id}
        className="font-display text-[1.5rem] font-semibold leading-tight tracking-tight text-ink sm:text-[1.8rem]"
      >
        {children}
      </h2>
      {note && <p className="text-sm text-muted">{note}</p>}
    </div>
  );
}

const strengthIcons = {
  chart: ChartIcon,
  users: UsersIcon,
  calculator: CalculatorIcon,
  book: BookIcon,
  target: TargetIcon,
  globe: GlobeIcon,
} as const;

/** Heading + short intro used by the full-width sections below the course content. */
function SectionIntro({
  id,
  title,
  intro,
}: {
  id: string;
  title: string;
  intro: string;
}) {
  return (
    <div className="max-w-2xl">
      <h2
        id={id}
        className="font-display text-[1.75rem] font-semibold leading-tight tracking-tight text-ink sm:text-[2.1rem]"
      >
        {title}
      </h2>
      <p className="mt-3 leading-relaxed text-muted">{intro}</p>
    </div>
  );
}

/** Shared width and spacing for the sections after the course content. */
const wide = "mx-auto w-full px-4 sm:px-14 lg:px-16";
const band = "py-9 sm:py-11 lg:py-12";

/** Institute strengths, the same on every course page (as on capitus.in). */
async function WhatMakesUsSpecial() {
  const strengths = await getStrengths();
  return (
    <section
      id="why-capitus"
      aria-labelledby="why-capitus-title"
      className="scroll-mt-28 border-t border-line"
    >
      <div className={`${wide} ${band}`}>
        <SectionIntro
          id="why-capitus-title"
          title="What makes Capitus special"
          intro="What sets Capitus Global Business School apart, on every course we teach."
        />
        {/* a ruled grid: hairlines between the six points (the 1px gaps show the line colour) */}
        <ul className="mt-6 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {strengths.map((s) => {
            const Icon = strengthIcons[s.icon];
            return (
              <li key={s.title} className="bg-white p-5 lg:p-6">
                <Icon className="h-6 w-6 text-secondary" />
                <h3 className="mt-4 font-display text-[1.05rem] font-semibold leading-snug text-ink">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {s.body}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** "Recognition & beyond": partnership and certification (images from capitus.in) with captions. */
function Recognition() {
  return (
    <section id="recognition" aria-labelledby="recognition-title" className="scroll-mt-28 border-t border-line">
      <div className={`${wide} ${band} grid gap-6 lg:grid-cols-12 lg:gap-12`}>
        <div className="lg:col-span-4">
          <SectionIntro
            id="recognition-title"
            title="Recognition & beyond"
            intro="An international partnership and a certified quality management system stand behind every course at Capitus."
          />
        </div>
        <ul className="grid gap-8 sm:grid-cols-2 lg:col-span-8">
          {recognitions.map((r) => (
            <li key={r.src}>
              <figure>
                <Image quality={PHOTO_QUALITY}
                  src={r.src}
                  alt={r.alt}
                  width={r.width}
                  height={r.height}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                  // both certificates (cropped to their frames) share one shape, so the captions line up
                  className="aspect-[1.9/1] h-auto w-full rounded-inner object-fill"
                />
                <figcaption className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">{r.tag}</p>
                  <h3 className="mt-1 font-display text-lg font-semibold leading-snug text-ink">{r.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{r.body}</p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Key facts in the banner: one small box of label/value pairs (only those entered in the admin). */
function BannerFacts({ course }: { course: CourseDetail }) {
  // "ICMAI (Institute of Cost Accountants of India)" → "ICMAI"; the full name stays available on hover
  const awarded = course.awardingBody.split(" (")[0].trim();
  const facts = [
    { label: "Duration", value: course.duration },
    { label: "Awarded by", value: awarded, full: course.awardingBody },
    { label: "Classes", value: course.mode },
    {
      label: course.type === "professional" ? "Structure" : "Syllabus",
      value: course.modules.length
        ? `${course.modules.length} ${course.type === "professional" ? "levels" : "modules"}`
        : "",
    },
  ].filter((f) => f.value);
  if (facts.length === 0) return null;

  return (
    <dl className="inline-flex max-w-full flex-wrap divide-x divide-white/15 border border-white/15 bg-white/[0.05] py-3 backdrop-blur">
      {facts.map(({ label, value, full }) => (
        <div key={label} className="min-w-0 px-4 sm:px-5">
          <dt className="text-xs text-white/55">{label}</dt>
          <dd className="mt-0.5 whitespace-nowrap text-sm font-semibold text-white" title={full !== value ? full : undefined}>
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Syllabus as numbered rows (levels for professional courses, modules for short-term ones). */
function ModuleList({ modules }: { modules: CourseDetail["modules"] }) {
  return (
    <ol className="mt-5 border-t border-line">
      {modules.map((m, i) => (
        <li
          key={`${m.title}-${i}`}
          className="flex gap-4 border-b border-line py-4 sm:gap-6"
        >
          <span className="w-7 shrink-0 pt-px font-display text-sm font-semibold tabular-nums text-secondary">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0">
            <h3 className="font-semibold leading-snug text-ink">{m.title}</h3>
            {m.description && (
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-muted">
                {m.description}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Phones: a one-line call / WhatsApp prompt after the introduction (the form is further down). */
async function QuickContact({ course }: { course: CourseDetail }) {
  const contact = await getContact();
  return (
    <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line px-4 py-3 lg:hidden">
      <p className="text-sm font-medium text-ink">
        Questions about {course.shortTitle}?
      </p>
      <div className="flex gap-2">
        <a
          href={`tel:${contact.phone.tel}`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white"
        >
          <PhoneIcon className="h-4 w-4" /> Call
        </a>
        <a
          href={whatsappHref(
            contact,
            `Hi Capitus, I'd like to know more about ${course.title}.`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-sm font-semibold text-ink"
        >
          <WhatsAppIcon className="h-4 w-4 text-[#25d366]" /> WhatsApp
        </a>
      </div>
    </div>
  );
}

async function EnquiryCard({ course }: { course: CourseDetail }) {
  const contact = await getContact();
  return (
    <div
      id="enquire"
      className="glass scroll-mt-36 rounded-card border border-line bg-white/55 p-5 xl:p-6 shadow-[0_12px_32px_-24px_rgba(15,23,80,0.35)]"
    >
      <h2 className="font-display text-xl font-semibold leading-tight text-ink">
        Ask about {course.shortTitle}
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        A counsellor will call you back about batches and fees.
      </p>
      <div className="mt-4">
        <EnquiryForm courseSlug={course.slug} courseName={course.title} />
      </div>
      <div className="mt-5 border-t border-line pt-4">
        <p className="text-center text-xs font-medium text-muted">Prefer to talk? Reach us directly</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <a
            href={`tel:${contact.phone.tel}`}
            aria-label={`Call ${contact.phone.display}`}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-line px-3 py-2.5 text-sm font-semibold text-ink transition hover:border-brand/40 hover:bg-surface"
          >
            <PhoneIcon className="h-4 w-4 text-secondary" /> Call us
          </a>
          <a
            href={whatsappHref(contact, `Hi Capitus, I'd like to know more about ${course.title}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-line px-3 py-2.5 text-sm font-semibold text-ink transition hover:border-[#25d366]/50 hover:bg-[#25d366]/5"
          >
            <WhatsAppIcon className="h-4 w-4 text-[#25d366]" /> WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

function RelatedCard({ c }: { c: Course }) {
  return (
    <li className="group relative flex w-[82%] shrink-0 snap-start glass flex-col rounded-card border border-line bg-white/55 p-5 transition duration-300 hover:border-secondary/40 sm:w-auto sm:p-6">
      <p className="text-xs font-semibold text-secondary">
        {c.category ?? c.shortTitle}
      </p>
      <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-ink">
        <Link
          href={`/courses/${c.slug}`}
          className="after:absolute after:inset-0 after:rounded-card"
        >
          {c.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
        {c.summary}
      </p>
      <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-secondary">
        View course{" "}
        <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-1" />
      </span>
    </li>
  );
}
