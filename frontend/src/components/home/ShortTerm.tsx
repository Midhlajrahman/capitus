"use client";

import Link from "next/link";
import { useState } from "react";
import { shortTermCourses, type ShortTermCategory } from "@/lib/content";
import { site } from "@/lib/site";
import { Eyebrow } from "../Eyebrow";
import { ArrowRightIcon, BookIcon, BriefcaseIcon, CalculatorIcon, ChartIcon, FileIcon, GlobeIcon, PhoneIcon } from "../icons";

const iconFor: Record<string, typeof BookIcon> = {
  "certification-in-indian-accounting": CalculatorIcon,
  "diploma-in-financial-accounting": FileIcon,
  "certification-in-gulf-accounting": GlobeIcon,
  "masters-in-indian-and-foreign-accounting": GlobeIcon,
  "masters-in-financial-accounting": ChartIcon,
  "international-accounting-professional": BriefcaseIcon,
  "ms-office": FileIcon,
  zoho: ChartIcon,
  tally: CalculatorIcon,
  "office-administration": BriefcaseIcon,
  cat: BookIcon,
};

const filters: ("All" | ShortTermCategory)[] = ["All", "Accounting", "Software & office", "Foundation"];

/**
 * Short-term courses (all 11 from capitus.in) with category filter pills.
 * Cards: icon, category, name, description, enquiry link. A "not sure?" counsellor card always ends the grid.
 */
export function ShortTerm() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const shown = filter === "All" ? shortTermCourses : shortTermCourses.filter((c) => c.category === filter);
  const count = (f: (typeof filters)[number]) =>
    f === "All" ? shortTermCourses.length : shortTermCourses.filter((c) => c.category === f).length;

  return (
    <section id="short-term-courses" aria-labelledby="short-term-title" className="pb-12 sm:pb-16 lg:pb-20">
      <div className="mx-auto w-full px-8 sm:px-14 lg:px-16">
        {/* header */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>Skill courses</Eyebrow>
            <h2 id="short-term-title" className="mt-4 max-w-xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
              Short-term Accounting Courses in <span className="text-secondary">Calicut</span>
            </h2>
          </div>
          <p className="text-muted lg:col-span-5">
            Specialized short-term accounting courses designed to help students and job seekers build practical
            accounting skills and improve career opportunities in today&apos;s competitive market.
          </p>
        </div>

        {/* filters */}
        <div role="group" aria-label="Filter courses" className="mt-8 flex flex-wrap gap-2 sm:mt-10">
          {filters.map((f) => {
            const on = f === filter;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(f)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  on ? "bg-brand text-white" : "bg-surface text-ink ring-1 ring-line hover:text-secondary hover:ring-secondary/50"
                }`}
              >
                {f}
                <span
                  className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] ${
                    on ? "bg-accent text-brand-dark" : "bg-white text-muted ring-1 ring-line"
                  }`}
                >
                  {count(f)}
                </span>
              </button>
            );
          })}
        </div>

        {/* cards */}
        <ul aria-live="polite" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((c) => {
            const Icon = iconFor[c.slug] ?? BookIcon;
            return (
              <li
                key={c.slug}
                className="group relative flex flex-col rounded-[1.5rem] bg-surface p-6 ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_24px_50px_-30px_rgba(31,99,210,0.5)] hover:ring-secondary/40"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-secondary ring-1 ring-line transition duration-300 group-hover:bg-secondary group-hover:text-white group-hover:ring-secondary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted ring-1 ring-line">
                    {c.category}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-lg font-semibold leading-snug text-ink">{c.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{c.detail}</p>
                <div className="mt-auto pt-5">
                  <Link
                    href="#contact"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary after:absolute after:inset-0 after:rounded-[1.5rem]"
                  >
                    Enquire about this course
                    <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-1" />
                  </Link>
                </div>
              </li>
            );
          })}

          {/* counsellor card */}
          <li className="relative isolate flex flex-col justify-between overflow-hidden rounded-[1.5rem] bg-brand p-6 text-white">
            <div aria-hidden className="absolute -right-16 -top-16 -z-10 h-48 w-48 rounded-full bg-secondary/60 blur-3xl" />
            <div>
              <p className="font-display text-xl font-semibold">Not sure which course fits you?</p>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Tell us your background and goals — our team will help you choose.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                href="#contact"
                className="group inline-flex items-center gap-3 rounded-full bg-accent py-1.5 pl-4 pr-1.5 text-sm font-semibold text-brand-dark transition hover:bg-accent-dark"
              >
                Talk to a counsellor
                <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-white">
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </span>
              </Link>
              <a
                href={`tel:${site.phone.tel}`}
                aria-label={`Call ${site.phone.display}`}
                className="grid h-10 w-10 place-items-center rounded-full ring-1 ring-white/30 transition hover:bg-white/10"
              >
                <PhoneIcon className="h-4 w-4" />
              </a>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}
