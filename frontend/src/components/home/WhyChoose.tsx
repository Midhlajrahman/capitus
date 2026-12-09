import Image from "next/image";
import { Eyebrow } from "../Eyebrow";
import { reasons } from "@/lib/content";
import { BriefcaseIcon, GlobeIcon, TargetIcon, UsersIcon } from "../icons";

const icons = [TargetIcon, UsersIcon, BriefcaseIcon, GlobeIcon];

function ReasonCard({ i }: { i: number }) {
  const r = reasons[i];
  const Icon = icons[i];
  return (
    <li className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-secondary/40 hover:shadow-[0_20px_40px_-24px_rgba(31,99,210,0.55)]">
      {/* logo-blue wash that rises on hover */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-0 bg-linear-to-t from-brand-soft to-transparent transition-all duration-500 group-hover:h-full" />
      <span className="relative flex items-start justify-between">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-secondary transition duration-300 group-hover:rotate-[-6deg] group-hover:bg-secondary group-hover:text-white">
          <Icon className="h-5 w-5" />
        </span>
        <span aria-hidden className="font-display text-sm font-semibold text-line transition group-hover:text-secondary/60">
          {String(i + 1).padStart(2, "0")}
        </span>
      </span>
      <h3 className="relative mt-auto pt-10 font-semibold text-ink">{r.title}</h3>
      <p className="relative mt-1.5 text-sm leading-relaxed text-muted">{r.body}</p>
    </li>
  );
}

export function WhyChoose() {
  return (
    <section id="why-capitus" aria-labelledby="why-title" className="pb-16 sm:pb-24">
      <div className="mx-auto w-full px-8 sm:px-14 lg:px-16">
        <Eyebrow>Why Capitus</Eyebrow>
        <h2 id="why-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Why Choose Capitus?
        </h2>
        <p className="mt-3 max-w-md text-muted">
          Industry-focused education, expert mentorship and a career-oriented approach — all under one roof in Calicut.
        </p>

        <div className="mt-10 grid gap-4 lg:grid-cols-[1fr_1.7fr_1fr]">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <ReasonCard i={0} />
            <ReasonCard i={1} />
          </ul>

          <div className="relative min-h-[22rem] overflow-hidden rounded-2xl bg-linear-to-br from-secondary via-brand to-brand-dark">
            <div aria-hidden className="bg-grid-light absolute inset-0" />
            <div aria-hidden className="absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-accent/25 blur-3xl" />
            <Image
              src="/images/hero-student.webp"
              alt="Smiling young professional in a black blazer with arms crossed"
              width={838}
              height={1081}
              sizes="(min-width: 1024px) 26rem, 80vw"
              className="absolute bottom-0 left-1/2 h-[95%] w-auto max-w-none -translate-x-1/2"
            />
          </div>

          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <ReasonCard i={2} />
            <ReasonCard i={3} />
          </ul>
        </div>
      </div>
    </section>
  );
}
