"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Testimonial } from "@/lib/content";
import { Eyebrow } from "../Eyebrow";
import { sectionTitle } from "../SectionHead";
import { StarIcon } from "../icons";
import { DarkGlow } from "../ui";
import { PHOTO_QUALITY } from "@/lib/images";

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
    <Image quality={PHOTO_QUALITY} src={t.photo} alt="" width={81} height={81} className={`${size} shrink-0 rounded-full object-cover`} />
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
      <figure className="group glass flex h-full flex-col rounded-card bg-white/80 p-6 ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(74,29,255,0.5)] hover:ring-secondary/40">
        <figcaption className="flex items-center gap-3">
          <Avatar t={t} />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate font-display font-semibold capitalize text-ink">{t.name}</span>
            <span className="mt-0.5 block text-xs text-muted">{t.designation}</span>
          </span>
          <span
            aria-hidden
            className="cut grid h-10 w-10 shrink-0 place-items-center bg-accent text-brand-dark transition duration-300 [--cut:8px] group-hover:bg-brand group-hover:text-accent"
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
 * The loop only runs while the row is on (or near) the screen, so it costs nothing while the visitor reads the rest
 * of the page (moving it every frame also made the browser re-check every scroll animation on the page).
 */
function Row({ items, dir, seconds }: { items: Testimonial[]; dir: "left" | "right"; seconds: number }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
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
      raf = 0;
      const dt = Math.min(now - last, 64);
      last = now;
      if (!drag) {
        if (Math.abs(velocity) > 0.01) {
          offset += velocity * dt;
          velocity *= Math.pow(0.94, dt / 16);
        } else if (!hover && !focus) {
          const speed = half / (seconds * 1000);
          offset += (dir === "left" ? -speed : speed) * dt;
        }
        offset = wrapOffset(offset);
        apply();
      }
      if (onScreen) raf = requestAnimationFrame(tick);
    };
    let onScreen = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen && !raf) {
          last = performance.now(); // carry on from where it stopped, without a jump
          raf = requestAnimationFrame(tick);
        }
      },
      { rootMargin: "200px 0px" },
    );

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
    io.observe(wrap);
    wrap.addEventListener("pointerdown", onDown);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerup", onUp);
    wrap.addEventListener("pointercancel", onUp);
    wrap.addEventListener("pointerenter", onEnter);
    wrap.addEventListener("pointerleave", onLeave);
    wrap.addEventListener("focusin", onFocusIn);
    wrap.addEventListener("focusout", onFocusOut);
    apply();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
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
 * Student reviews in a soft panel: centred header, then two rows of review cards
 * that scroll automatically in opposite directions and can be swiped/dragged (they stop on hover/focus). Transform-animated rows — no scroll container — so page scrolling is never captured.
 * Reviews come from Django admin (Testimonials) via getTestimonials(); see TestimonialsSection.tsx.
 * No review/rating structured data is emitted.
 */
export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  const half = Math.ceil(testimonials.length / 2);
  const rows = [testimonials.slice(0, half), testimonials.slice(half)].filter((r) => r.length);

  return (
    <section id="results" aria-labelledby="testimonials-title" className="pb-12 sm:px-4 sm:pb-16 lg:pb-20">
      <div className="relative isolate overflow-hidden bg-brand-dark sm:rounded-card py-14 text-white sm:py-20">
        <DarkGlow />
        <div aria-hidden className="absolute inset-x-0 top-10 -z-10 hidden h-px bg-white/10 sm:block" />

        {/* header */}
        <div className="mx-auto max-w-2xl px-4 sm:px-6 sm:text-center">
          <div className="flex sm:justify-center">
            <Eyebrow tone="dark">Voices of success</Eyebrow>
          </div>
          <h2 id="testimonials-title" className={`title-light mt-4 ${sectionTitle}`}>
            What our <span className="text-accent">students</span> say
          </h2>
          <p className="mt-4 text-[15px] text-pretty text-white/65 sm:text-base">Real experiences from students who trained with Capitus.</p>

        </div>

        {testimonials.length > 0 ? (
          <>
            <div
              data-no-reveal
              aria-label="Student reviews"
              role="region"
              className="review-rows mt-10 space-y-4 sm:mt-12 sm:space-y-5"
            >
              {rows.map((r, i) => (
                <Row key={i} items={r} dir={i % 2 ? "right" : "left"} seconds={i % 2 ? 80 : 70} />
              ))}
            </div>
          </>
        ) : (
          <div className="mx-auto mt-10 max-w-2xl rounded-card border border-dashed border-line bg-white p-8 text-center">
            <p className="text-muted">
              Student stories will be published here soon. Want to hear from our students directly?{" "}
              <Link href="/contact" className="font-semibold text-secondary underline underline-offset-4">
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
