import Image from "next/image";
import { Eyebrow } from "../Eyebrow";
import { faqs } from "@/lib/content";
import { ChevronDownIcon } from "../icons";

/** Dark FAQ card: heading + visual on the left, native <details> accordion on the right (no JS). */
export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="pb-16 sm:pb-24">
      <div className="mx-auto w-full px-3 sm:px-4">
        <div className="grid gap-8 rounded-[2rem] bg-brand-dark px-5 py-8 sm:px-10 sm:py-12 lg:px-12 lg:grid-cols-[1fr_1.35fr] lg:gap-12">
          <div className="flex flex-col">
            <Eyebrow tone="dark">FAQ</Eyebrow>
            <h2 id="faq-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Got questions about CA, ACCA or CMA coaching in Calicut? Here are answers to the questions students ask us
              most.
            </p>
            <div className="relative mt-8 hidden min-h-64 flex-1 overflow-hidden rounded-2xl bg-linear-to-br from-secondary to-brand lg:block">
              <div aria-hidden className="bg-grid-light absolute inset-0" />
              <Image
                src="/images/hero-student.webp"
                alt=""
                aria-hidden
                width={838}
                height={1081}
                sizes="20rem"
                className="absolute bottom-0 left-1/2 h-[92%] w-auto max-w-none -translate-x-1/2"
              />
            </div>
          </div>

          <div className="space-y-3">
            {faqs.map((f, i) => (
              <details key={f.q} className="group rounded-xl bg-white open:ring-2 open:ring-secondary" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-5 py-4 text-left">
                  <h3 className="text-sm font-semibold text-ink sm:text-base">{f.q}</h3>
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-soft text-secondary transition group-open:rotate-180 group-open:bg-secondary group-open:text-white">
                    <ChevronDownIcon className="h-4 w-4" />
                  </span>
                </summary>
                <div className="px-5 pb-5 text-sm leading-relaxed text-muted">
                  <p>{f.a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
