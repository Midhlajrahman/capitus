import Link from "next/link";
import { Eyebrow } from "../Eyebrow";
import { courses, photos } from "@/lib/content";
import { ArrowRightIcon } from "../icons";
import { ImageSlot } from "../ImageSlot";

// Bento layout: row 1 = 3/5 + 2/5, row 2 = 2/5 + 3/5, row 3 = full width
const spans: Record<string, string> = {
  ca: "lg:col-span-3",
  acca: "lg:col-span-2",
  "cma-usa": "lg:col-span-2",
  "cma-india": "lg:col-span-3",
  "short-term-accounting": "lg:col-span-5 lg:h-64",
};

export function Courses() {
  return (
    <section id="courses" aria-labelledby="courses-title" className="pb-16 sm:pb-24">
      <div className="mx-auto w-full px-8 sm:px-14 lg:px-16">
        <Eyebrow>Our courses</Eyebrow>
        <h2 id="courses-title" className="mt-4 max-w-lg font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Professional Accounting Courses in Calicut
        </h2>
        <p className="mt-3 max-w-xl text-muted">
          Coaching for every career goal — from CA coaching in Calicut to ACCA and CMA coaching in Kerala, plus
          practical short-term accounting courses.
        </p>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {courses.map((c) => (
            <li key={c.slug} className={`group relative h-80 overflow-hidden rounded-2xl ${spans[c.slug] ?? ""}`}>
              <ImageSlot
                photo={photos.courses[c.slug]}
                sizes="(min-width: 1024px) 40rem, (min-width: 640px) 50vw, 100vw"
                className="transition duration-500 group-hover:scale-105"
              />
              <div aria-hidden className="absolute inset-0 bg-linear-to-t from-brand-dark/95 via-brand-dark/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <h3 className="text-xl font-semibold">
                  <Link href={`/courses/${c.slug}`} className="after:absolute after:inset-0">
                    {c.title}
                  </Link>
                </h3>
                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-white/80">{c.summary}</p>
                <span className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-secondary-light">
                  Explore course
                  <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
