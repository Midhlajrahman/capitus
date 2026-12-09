import { steps } from "@/lib/content";
import { Eyebrow } from "../Eyebrow";

export function Steps() {
  return (
    <section aria-labelledby="steps-title" className="mx-auto w-full px-3 pb-16 sm:px-4 sm:pb-24">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-linear-to-br from-secondary to-brand px-5 py-16 text-white sm:px-10 sm:py-20 lg:px-12">
        <div aria-hidden className="bg-grid-light absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div aria-hidden className="absolute -right-20 -top-20 -z-10 h-80 w-80 rounded-full bg-accent/15 blur-3xl" />
        <div>
          <div className="mx-auto max-w-xl text-center">
            <Eyebrow tone="dark">How it works</Eyebrow>
            <h2 id="steps-title" className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Your Path to a Global Qualification in 4 Steps
            </h2>
            <p className="mt-3 text-white/75">
              From your first conversation with us to exam day — a clear, guided journey towards CA, ACCA or CMA.
            </p>
          </div>
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-2xl bg-white p-6 text-ink shadow-xl shadow-brand-dark/20">
                <span className="font-display text-4xl font-semibold text-secondary">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
