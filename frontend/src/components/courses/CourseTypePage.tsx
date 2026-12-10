import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { PageBanner } from "@/components/PageBanner";
import { Faq } from "@/components/home/Faq";
import { CourseTile } from "@/components/home/Courses";
import { ShortTermGrid } from "@/components/home/ShortTermList";
import { Steps } from "@/components/home/Steps";
import { courseTypes, getCourses, type CourseType } from "@/lib/cms";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";

/** Page copy per course type (the courses themselves come from Django admin). */
const COPY: Record<CourseType, { title: string; highlight: string; intro: string; description: string }> = {
  professional: {
    title: "Professional accounting",
    highlight: "courses",
    intro: "Coaching for globally recognised accounting and finance qualifications, with expert mentors and regular practice.",
    description: "Professional accounting courses at Capitus Global Business School, Calicut: coaching for globally recognised qualifications.",
  },
  short_term: {
    title: "Short-term",
    highlight: "skill courses",
    intro: "Practical, job-oriented courses that help students and job seekers build employable accounting and office skills.",
    description: "Short-term, job-oriented accounting and office skill courses at Capitus Global Business School, Calicut.",
  },
};

export function courseTypeMetadata(type: CourseType): Metadata {
  const t = courseTypes[type];
  return {
    title: t.label,
    description: COPY[type].description,
    alternates: { canonical: t.href },
  };
}

/** One course type's listing page: banner, only that type's courses, then the usual path + FAQ sections. */
export async function CourseTypePage({ type }: { type: CourseType }) {
  const t = courseTypes[type];
  const copy = COPY[type];
  const { professional, shortTerm, categories } = await getCourses();
  const list = type === "professional" ? professional : shortTerm;

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: t.label,
    itemListElement: list.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `${site.url}/courses/${c.slug}`, name: c.title })),
  };

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: t.label, path: t.href }]),
          ...(list.length ? [itemList] : []),
        ]}
      />
      <PageBanner
        crumb={t.label}
        eyebrow={list.length ? `${list.length} ${list.length === 1 ? "course" : "courses"}` : "Our courses"}
        title={copy.title}
        highlight={copy.highlight}
        intro={copy.intro}
      />

      <section aria-labelledby="type-courses-title" className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto w-full px-4 sm:px-14 lg:px-16">
          <h2 id="type-courses-title" className="sr-only">
            {t.label}
          </h2>
          {list.length === 0 ? (
            <p className="rounded-[1.5rem] bg-surface p-8 text-center text-muted ring-1 ring-line">
              No courses are listed here right now. Please call us to ask about upcoming batches.
            </p>
          ) : type === "professional" ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((c, i) => (
                <CourseTile key={c.id} c={c} i={i} />
              ))}
            </ul>
          ) : (
            <ShortTermGrid courses={list} categories={categories} />
          )}
        </div>
      </section>

      <Steps />
      <Faq />
    </>
  );
}
