"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { testimonials, type Testimonial } from "@/lib/content";
import { site } from "@/lib/site";
import { Eyebrow } from "../Eyebrow";
import { StarIcon } from "../icons";

const initial = (name: string) => name.replace(/[^A-Za-z]/g, "").charAt(0).toUpperCase() || "S";

function Stars({ value, className = "h-4 w-4" }: { value: number; className?: string }) {
  return (
    <span className="flex gap-0.5 text-[#f5b400]" role="img" aria-label={`Rated ${value} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <StarIcon key={i} className={`${className} ${i < Math.round(value) ? "" : "opacity-25"}`} />
      ))}
    </span>
  );
}

function Avatar({ t, size = "h-12 w-12" }: { t: Testimonial; size?: string }) {
  return t.photo ? (
    <Image src={t.photo} alt="" width={81} height={81} className={`${size} shrink-0 rounded-full object-cover`} />
  ) : (
    <span aria-hidden className={`${size} grid shrink-0 place-items-center rounded-full bg-linear-to-br from-secondary to-brand font-semibold text-white`}>
      {initial(t.name)}
    </span>
  );
}

function QuoteIcon(p: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
      <path d="M9.6 5C5.9 6.3 3 9.6 3 14.2V19h7v-7H6.4c.3-2.4 1.8-4.2 4-5.1L9.6 5Zm11 0c-3.7 1.3-6.6 4.6-6.6 9.2V19h7v-7h-3.6c.3-2.4 1.8-4.2 4-5.1L20.6 5Z" />
    </svg>
  );
}

function ReviewCard({ t, hidden }: { t: Testimonial; hidden?: boolean }) {
  return (
    <li aria-hidden={hidden || undefined} className="w-[18.5rem] shrink-0 sm:w-[23rem]">
      <figure className="group flex h-full flex-col rounded-[1.5rem] bg-white p-6 ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(31,99,210,0.5)] hover:ring-secondary/40">
        <figcaption className="flex items-center gap-3">
          <Avatar t={t} />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate font-semibold capitalize text-ink">{t.name}</span>
            <span className="mt-0.5 block text-xs text-muted">{t.course}</span>
          </span>
          <span
            aria-hidden
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-secondary transition duration-300 group-hover:bg-secondary group-hover:text-white"
          >
            <QuoteIcon className="h-4 w-4" />
          </span>
        </figcaption>
        {t.rating ? (
          <div className="mt-4">
            <Stars value={t.rating} />
          </div>
        ) : null}
        <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-muted">
          {t.title && <p className="mb-2 font-semibold text-ink">{t.title}</p>}
          <p>{t.quote}</p>
        </blockquote>
        {t.sample && (
          <span className="mt-4 w-fit rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">Sample</span>
        )}
      </figure>
    </li>
  );
}

/**
 * One endlessly scrolling row: the cards twice over, the copy hidden from assistive tech.
 * Driven by requestAnimationFrame (not CSS) so it can also be dragged / swiped: the row follows the
 * pointer, keeps a little momentum on release, then resumes auto-scrolling. touch-action: pan-y keeps
 * vertical page scrolling on touch devices. Only the DOM transform is written — no re-renders per frame.
 */
function Row({ items, dir, seconds, paused }: { items: Testimonial[]; dir: "left" | "right"; seconds: number; paused: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track) return;

    let half = track.scrollWidth / 2;
    let offset = dir === "left" ? 0 : -half;
    let hover = false;
    let focus = false;
    let drag: { id: number; x: number; start: number; lastX: number; lastT: number } | null = null;
    let velocity = 0; // px per ms, from the last drag
    let moved = 0;
    let last = performance.now();
    let raf = 0;

    const wrapOffset = (x: number) => (half > 0 ? ((((x % half) + half) % half) - half) : 0);
    const apply = () => {
      track.style.transform = `translate3d(${offset}px,0,0)`;
    };

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      if (!drag) {
        if (Math.abs(velocity) > 0.01) {
          offset += velocity * dt;
          velocity *= Math.pow(0.94, dt / 16);
        } else if (!hover && !focus && !pausedRef.current) {
          const speed = half / (seconds * 1000);
          offset += (dir === "left" ? -speed : speed) * dt;
        }
        offset = wrapOffset(offset);
        apply();
      }
      raf = requestAnimationFrame(tick);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, start: offset, lastX: e.clientX, lastT: e.timeStamp };
      velocity = 0;
      moved = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 4 && !wrap.hasPointerCapture(e.pointerId)) {
        wrap.setPointerCapture(e.pointerId);
        wrap.dataset.dragging = "true";
      }
      const dt = e.timeStamp - drag.lastT;
      if (dt > 0) velocity = (e.clientX - drag.lastX) / dt;
      drag.lastX = e.clientX;
      drag.lastT = e.timeStamp;
      offset = wrapOffset(drag.start + dx);
      apply();
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (e.timeStamp - drag.lastT > 80) velocity = 0; // held still before release: no fling
      velocity = Math.max(-3, Math.min(3, velocity));
      drag = null;
      delete wrap.dataset.dragging;
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hover = true;
    };
    const onLeave = () => {
      hover = false;
    };
    const onFocusIn = () => {
      focus = true;
    };
    const onFocusOut = () => {
      focus = false;
    };
    const ro = new ResizeObserver(() => {
      half = track.scrollWidth / 2;
      offset = wrapOffset(offset);
    });

    ro.observe(track);
    wrap.addEventListener("pointerdown", onDown);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerup", onUp);
    wrap.addEventListener("pointercancel", onUp);
    wrap.addEventListener("pointerenter", onEnter);
    wrap.addEventListener("pointerleave", onLeave);
    wrap.addEventListener("focusin", onFocusIn);
    wrap.addEventListener("focusout", onFocusOut);
    apply();
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      wrap.removeEventListener("pointerdown", onDown);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerup", onUp);
      wrap.removeEventListener("pointercancel", onUp);
      wrap.removeEventListener("pointerenter", onEnter);
      wrap.removeEventListener("pointerleave", onLeave);
      wrap.removeEventListener("focusin", onFocusIn);
      wrap.removeEventListener("focusout", onFocusOut);
    };
  }, [dir, seconds]);

  return (
    <div
      ref={wrapRef}
      className="cursor-grab touch-pan-y select-none overflow-hidden py-2 data-[dragging=true]:cursor-grabbing [&_img]:pointer-events-none"
    >
      <ul ref={trackRef} className="flex w-max items-stretch gap-4 pr-4 will-change-transform sm:gap-5 sm:pr-5">
        {items.map((t, i) => (
          <ReviewCard key={`a-${i}`} t={t} />
        ))}
        {items.map((t, i) => (
          <ReviewCard key={`b-${i}`} t={t} hidden />
        ))}
      </ul>
    </div>
  );
}

/**
 * Student reviews in a soft panel: centred header with the overall rating, then two rows of review cards
 * that scroll automatically in opposite directions and can be swiped/dragged (pause on hover/focus or
 * with the pause button). Transform-animated rows — no scroll container — so page scrolling is never captured.
 * Reviews are the real ones from capitus.in (see content.ts). No review/rating structured data is emitted.
 */
export function Testimonials() {
  const [paused, setPaused] = useState(false);
  const half = Math.ceil(testimonials.length / 2);
  const rows = [testimonials.slice(0, half), testimonials.slice(half)].filter((r) => r.length);

  return (
    <section id="results" aria-labelledby="testimonials-title" className="px-3 pb-12 sm:px-4 sm:pb-16 lg:pb-20">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-linear-to-b from-brand-soft via-brand-soft/60 to-surface py-12 sm:py-16">
        <div aria-hidden className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" />

        {/* header */}
        <div className="mx-auto max-w-2xl px-6 text-center">
          <div className="flex justify-center">
            <Eyebrow>Voices of success</Eyebrow>
          </div>
          <h2 id="testimonials-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
            What Our <span className="text-secondary">Students</span> Say
          </h2>
          <p className="mt-4 text-muted">Real experiences from students who trained with Capitus.</p>

          {site.rating && testimonials.length > 0 && (
            <div className="mt-6 inline-flex items-center gap-4 rounded-full bg-white py-2 pl-2 pr-5 shadow-sm ring-1 ring-line">
              <span className="flex -space-x-2.5">
                {testimonials.slice(0, 4).map((s, i) => (
                  <span key={`${s.name}-${i}`} className="rounded-full ring-2 ring-white">
                    <Avatar t={s} size="h-9 w-9 text-xs" />
                  </span>
                ))}
              </span>
              <span className="text-left leading-tight">
                <span className="flex items-center gap-2">
                  <span className="font-display text-lg font-semibold text-ink">
                    {site.rating.value.toFixed(1)}
                    <span className="text-sm text-muted">/{site.rating.outOf}</span>
                  </span>
                  <Stars value={site.rating.value} className="h-3.5 w-3.5" />
                </span>
                {site.rating.reviews && <span className="block text-xs text-muted">From {site.rating.reviews} reviews</span>}
              </span>
            </div>
          )}
        </div>

        {testimonials.length > 0 ? (
          <>
            <div
              data-no-reveal
              aria-label="Student reviews"
              role="region"
              className="review-rows mt-10 space-y-4 sm:mt-12 sm:space-y-5 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
            >
              {rows.map((r, i) => (
                <Row key={i} items={r} dir={i % 2 ? "right" : "left"} seconds={i % 2 ? 80 : 70} paused={paused} />
              ))}
            </div>
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-pressed={paused}
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-ink ring-1 ring-line transition hover:text-secondary hover:ring-secondary/50"
              >
                <span aria-hidden className="flex h-3 w-3 items-center justify-center gap-[3px]">
                  {paused ? (
                    <span className="h-0 w-0 border-y-[6px] border-l-[9px] border-y-transparent border-l-current" />
                  ) : (
                    <>
                      <span className="h-3 w-[3px] rounded-sm bg-current" />
                      <span className="h-3 w-[3px] rounded-sm bg-current" />
                    </>
                  )}
                </span>
                {paused ? "Play reviews" : "Pause reviews"}
              </button>
            </div>
          </>
        ) : (
          <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-dashed border-line bg-white p-8 text-center">
            <p className="text-muted">
              Student stories will be published here soon. Want to hear from our students directly?{" "}
              <Link href="#contact" className="font-semibold text-secondary underline underline-offset-4">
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
