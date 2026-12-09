import Link from "next/link";
import { Eyebrow } from "../Eyebrow";
import { shortTermCourses } from "@/lib/content";
import { ArrowRightIcon, AwardIcon, BookIcon, CalculatorIcon, ChartIcon, ClockIcon, FileIcon } from "../icons";

const icons = [CalculatorIcon, FileIcon, ChartIcon, BookIcon, AwardIcon, ClockIcon];

export function ShortTerm() {
  return (
    <section id="short-term-courses" aria-labelledby="short-term-title" className="pb-16 sm:pb-24">
      <div className="mx-auto w-full px-8 sm:px-14 lg:px-16">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>Skill courses</Eyebrow>
          <h2 id="short-term-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Short-term Accounting Courses in Calicut
          </h2>
          <p className="mt-3 text-muted">
            Specialized short-term accounting courses designed to help students and job seekers build practical
            accounting skills and improve career opportunities in today&apos;s competitive market.
          </p>
        </div>

        <ul className="mt-12 grid overflow-hidden rounded-2xl border border-line sm:grid-cols-2 lg:grid-cols-3">
          {shortTermCourses.map((c, i) => {
            const Icon = icons[i % icons.length];
            return (
              <li key={c.name} className="-mb-px -mr-px border-b border-r border-line bg-white p-7 transition hover:bg-surface">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-secondary">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-8 font-semibold text-ink">{c.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{c.detail}</p>
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-secondary">
                  <ClockIcon className="h-3.5 w-3.5" /> {c.duration}
                </p>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 text-center">
          <Link
            href="/courses/short-term-accounting"
            className="group inline-flex items-center gap-3 rounded-full bg-brand py-1.5 pl-6 pr-1.5 text-sm font-semibold text-white transition hover:bg-secondary"
          >
            View all short-term courses
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-brand transition group-hover:translate-x-0.5">
              <ArrowRightIcon className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
