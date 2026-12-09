import Image from "next/image";
import { Eyebrow } from "../Eyebrow";
import Link from "next/link";
import { testimonials, type Testimonial } from "@/lib/content";
import { StarIcon } from "../icons";
import { TestimonialCarousel } from "./TestimonialCarousel";

/**
 * Student reviews carousel. REAL testimonials only (with consent). Sample cards are a dev-only
 * design preview (see content.ts) and never ship to production.
 * No review/rating structured data is emitted.
 */
function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-2">
      <span className="text-sm font-semibold text-ink">{rating.toFixed(1)}</span>
      <span className="flex gap-0.5 text-[#f5b400]" aria-label={`Rated ${rating} out of 5`} role="img">
        {Array.from({ length: 5 }, (_, i) => (
          <StarIcon key={i} className={`h-4 w-4 ${i < Math.round(rating) ? "" : "opacity-25"}`} />
        ))}
      </span>
    </span>
  );
}

function ReviewCard({ t }: { t: Testimonial }) {
  return (
    <li className="w-[85%] shrink-0 snap-start sm:w-[calc(50%-0.5rem)] lg:w-[calc((100%-2rem)/3)]">
      <figure className="relative flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-[0_10px_30px_-20px_rgba(4,0,76,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-20px_rgba(4,0,76,0.45)]">
        {t.sample && (
          <span className="absolute right-4 top-4 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
            Sample
          </span>
        )}
        {t.rating ? <Stars rating={t.rating} /> : null}
        <blockquote className="mt-4 flex-1">
          <p className="font-semibold text-ink">{t.title}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{t.quote}</p>
        </blockquote>
        <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
          {t.photo ? (
            <Image src={t.photo} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
          ) : (
            <span aria-hidden className="grid h-11 w-11 place-items-center rounded-full bg-linear-to-br from-secondary to-brand font-semibold text-white">
              {t.name.replace(/[^A-Za-z]/g, "").charAt(0) || "S"}
            </span>
          )}
          <span className="leading-tight">
            <span className="block font-semibold text-ink">{t.name}</span>
            <span className="mt-0.5 block text-xs text-muted">
              {t.course}
              {t.location ? ` · ${t.location}` : ""}
            </span>
          </span>
        </figcaption>
      </figure>
    </li>
  );
}

export function Testimonials() {
  return (
    <section id="results" aria-labelledby="testimonials-title" className="pb-16 sm:pb-24">
      <div className="mx-auto w-full px-8 sm:px-14 lg:px-16">
        <div className="mx-auto max-w-xl text-center">
          <Eyebrow>Testimonials</Eyebrow>
          <h2 id="testimonials-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            What Our Students Say
          </h2>
          <p className="mt-3 text-muted">Real experiences from students who trained with Capitus.</p>
        </div>

        {testimonials.length > 0 ? (
          <div className="mt-10">
            <TestimonialCarousel label="Student reviews">
              {testimonials.map((t, i) => (
                <ReviewCard key={`${t.name}-${i}`} t={t} />
              ))}
            </TestimonialCarousel>
          </div>
        ) : (
          <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-dashed border-line bg-surface p-8 text-center">
            <p className="text-muted">
              Student stories will be published here soon. Want to hear from our students directly?{" "}
              <Link href="#enquire" className="font-semibold text-secondary underline underline-offset-4">
                Talk to our team
              </Link>
              .
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
