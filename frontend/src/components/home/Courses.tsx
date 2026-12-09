import Link from "next/link";
import { getCourses, type Course } from "@/lib/cms";
import { photos } from "@/lib/content";
import { Eyebrow } from "../Eyebrow";
import { ArrowRightIcon, CheckIcon } from "../icons";
import { ImageSlot } from "../ImageSlot";

const pad = (n: number) => String(n).padStart(2, "0");

/** Standard course card: photo with tag + arrow, title, summary, footer link. Whole card is clickable. */
export function CourseTile({ c, i }: { c: Course; i: number }) {
  return (
    <li className="group relative flex flex-col rounded-[1.75rem] bg-white p-3 ring-1 ring-line transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_60px_-32px_rgba(31,99,210,0.55)] hover:ring-secondary/40">
      <div className="relative h-52 overflow-hidden rounded-[1.25rem] sm:h-56">
        <ImageSlot
          photo={c.photo}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
          className="transition duration-700 group-hover:scale-110"
        />
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-brand-dark/40 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-secondary shadow-sm backdrop-blur">
          {c.shortTitle}
        </span>
        <span
          aria-hidden
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-ink shadow-sm transition duration-300 group-hover:rotate-0 group-hover:bg-accent -rotate-45"
        >
          <ArrowRightIcon className="h-4 w-4" />
        </span>
      </div>

      <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
        <span className="font-display text-sm font-semibold text-secondary/50">{pad(i + 1)}</span>
        <h3 className="mt-1 font-display text-xl font-semibold leading-snug text-ink">
          <Link href={`/courses/${c.slug}`} className="after:absolute after:inset-0 after:rounded-[1.75rem]">
            {c.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{c.summary}</p>
        <div className="mt-auto pt-5">
        <div className="flex items-center justify-between border-t border-line pt-4">
          <span className="text-xs font-medium uppercase tracking-wider text-muted">Professional qualification</span>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary">
            Explore
            <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-1" />
          </span>
        </div>
        </div>
      </div>
    </li>
  );
}

/**
 * "Our Courses": header (heading left · intro + CTA right), then
 *   row 1 — CA · ACCA · CMA USA cards
 *   row 2 — CMA India card · wide navy feature card for the short-term courses
 * Professional courses and the short-term count come from Django admin (Courses).
 */
export async function Courses() {
  const { professional, shortTerm } = await getCourses();
  if (professional.length === 0 && shortTerm.length === 0) return null;

  return (
    <section id="courses" aria-labelledby="courses-title" className="pb-12 sm:pb-16 lg:pb-20">
      <div className="mx-auto w-full px-8 sm:px-14 lg:px-16">
        {/* header */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>Our courses</Eyebrow>
            <h2
              id="courses-title"
              className="mt-4 max-w-xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-5xl"
            >
              Professional Accounting Courses in <span className="text-secondary">Calicut</span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-muted">
              Coaching for every career goal — from CA coaching in Calicut to ACCA and CMA coaching in Kerala, plus
              practical short-term accounting courses.
            </p>
            <Link
              href="#contact"
              className="group mt-5 inline-flex items-center gap-4 rounded-full border border-line py-1.5 pl-5 pr-1.5 text-sm font-semibold text-ink transition hover:border-secondary hover:text-secondary"
            >
              Enquire now
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-white transition group-hover:bg-secondary">
                <ArrowRightIcon className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>

        {/* cards */}
        <ul className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
          {professional.map((c, i) => (
            <CourseTile key={c.slug} c={c} i={i} />
          ))}

          {shortTerm.length > 0 && (
            <li className="group relative isolate grid overflow-hidden rounded-[1.75rem] bg-brand text-white sm:col-span-2 lg:grid-cols-[1.1fr_1fr]">
              <div aria-hidden className="bg-grid-light absolute inset-0 -z-10 opacity-60" />
              <div aria-hidden className="absolute -left-16 -top-16 -z-10 h-64 w-64 rounded-full bg-secondary/50 blur-3xl" />

              <div className="flex flex-col p-7 sm:p-9">
                <span className="w-fit rounded-full bg-accent px-3 py-1 text-xs font-semibold text-brand-dark">
                  Job-oriented · {shortTerm.length} {shortTerm.length === 1 ? "course" : "courses"}
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold leading-snug sm:text-3xl">
                  <Link href="#short-term-courses" className="after:absolute after:inset-0">
                    Short-term Accounting Courses
                  </Link>
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-white/75">
                  Practical, job-oriented accounting courses for students and job seekers who want employable skills
                  quickly.
                </p>
                <ul className="mt-5 space-y-2 text-sm text-white/85">
                  {["Practical accounting skills", "For students & job seekers"].map((t) => (
                    <li key={t} className="flex items-center gap-2.5">
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-white/15 text-accent">
                        <CheckIcon className="h-3 w-3" />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
                <span className="mt-7 inline-flex w-fit items-center gap-4 rounded-full bg-white py-1.5 pl-5 pr-1.5 text-sm font-semibold text-ink transition group-hover:bg-accent">
                  Explore short-term courses
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-white">
                    <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </span>
              </div>

              <div className="relative m-3 mt-0 h-56 overflow-hidden rounded-[1.25rem] lg:ml-0 lg:mt-3 lg:h-auto">
                <ImageSlot
                  photo={photos.shortTermFeature}
                  sizes="(min-width: 1024px) 30vw, 100vw"
                  className="transition duration-700 group-hover:scale-105"
                />
              </div>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
