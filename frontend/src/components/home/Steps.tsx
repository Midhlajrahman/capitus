import Link from "next/link";
import { steps } from "@/lib/content";
import { site } from "@/lib/site";
import { Eyebrow } from "../Eyebrow";
import { ArrowRightIcon, AwardIcon, BookIcon, PhoneIcon, UsersIcon } from "../icons";

const icons = [PhoneIcon, BookIcon, UsersIcon, AwardIcon];
const pad = (n: number) => String(n).padStart(2, "0");
/** Desktop staircase: each step sits a little higher than the one before. */
const rise = ["lg:mt-36", "lg:mt-24", "lg:mt-12", "lg:mt-0"];

/**
 * "How it works" — four steps laid out as a rising staircase (desktop), climbing towards the goal card.
 * Each card shows a watermark number, icon, text and a 4-segment progress bar. Phone / tablet: stacked grid.
 */
export function Steps() {
  return (
    <section aria-labelledby="steps-title" className="pb-12 sm:pb-16 lg:pb-20">
      <div className="mx-auto w-full px-8 sm:px-14 lg:px-16">
        {/* header */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>How it works</Eyebrow>
            <h2 id="steps-title" className="mt-4 max-w-xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
              Your Path to a Global Qualification in <span className="text-secondary">4 Steps</span>
            </h2>
          </div>
          <p className="text-muted lg:col-span-5">
            From your first conversation with us to exam day — a clear, guided journey towards CA, ACCA or CMA.
          </p>
        </div>

        {/* staircase */}
        <ol className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4 lg:items-start">
          {steps.map((s, i) => {
            const Icon = icons[i];
            const goal = i === steps.length - 1;
            return (
              <li
                key={s.title}
                data-reveal
                className={`group relative isolate overflow-hidden rounded-[1.75rem] p-6 transition duration-300 hover:-translate-y-1.5 sm:p-7 ${rise[i]} ${
                  goal
                    ? "bg-brand text-white shadow-[0_30px_60px_-30px_rgba(4,0,76,0.7)]"
                    : "bg-surface text-ink ring-1 ring-line hover:bg-white hover:shadow-[0_28px_60px_-32px_rgba(31,99,210,0.5)] hover:ring-secondary/40"
                }`}
              >
                {/* watermark number */}
                <span
                  aria-hidden
                  className={`absolute -bottom-7 -right-2 -z-10 font-display text-[7.5rem] font-bold leading-none tracking-tighter transition-colors duration-300 ${
                    goal ? "text-white/[0.07]" : "text-brand/[0.05] group-hover:text-secondary/10"
                  }`}
                >
                  {pad(i + 1)}
                </span>
                {goal && <div aria-hidden className="absolute -bottom-20 -right-20 -z-10 h-56 w-56 rounded-full bg-secondary/50 blur-3xl" />}

                <div className="flex items-center justify-between">
                  <span
                    className={`grid h-12 w-12 place-items-center rounded-2xl transition duration-300 ${
                      goal
                        ? "bg-accent text-brand-dark"
                        : "bg-white text-secondary ring-1 ring-line group-hover:bg-secondary group-hover:text-white group-hover:ring-secondary"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  {goal ? (
                    <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-brand-dark">Your goal</span>
                  ) : (
                    <span className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">Step {pad(i + 1)}</span>
                  )}
                </div>

                <h3 className="mt-10 font-display text-xl font-semibold">{s.title}</h3>
                <p className={`mt-2 text-sm leading-relaxed ${goal ? "text-white/75" : "text-muted"}`}>{s.body}</p>

                {/* progress: how far along the path this step is */}
                <div aria-hidden className="mt-7 flex gap-1.5">
                  {steps.map((_, j) => (
                    <span
                      key={j}
                      className={`h-1 flex-1 rounded-full ${
                        j <= i ? (goal ? "bg-accent" : "bg-secondary") : goal ? "bg-white/20" : "bg-line"
                      }`}
                    />
                  ))}
                </div>
              </li>
            );
          })}
        </ol>

        {/* CTA bar */}
        <div
          data-reveal
          className="mt-6 flex flex-col gap-5 rounded-[1.5rem] bg-brand-soft p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <div>
            <p className="font-display text-xl font-semibold text-ink">Ready to take the first step?</p>
            <p className="mt-1 text-sm text-muted">Talk to our team about the course that fits your goals.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`tel:${site.phone.tel}`}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-ink ring-1 ring-line transition hover:text-secondary hover:ring-secondary"
            >
              <PhoneIcon className="h-4 w-4" />
              {site.phone.display}
            </a>
            <Link
              href="#contact"
              className="group inline-flex items-center gap-4 rounded-full bg-brand py-1.5 pl-5 pr-1.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
            >
              Start step 1
              <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-brand-dark transition group-hover:translate-x-0.5">
                <ArrowRightIcon className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
