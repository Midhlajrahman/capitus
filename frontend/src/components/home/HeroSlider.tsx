"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { HeroSlide } from "@/lib/cms";
import { onAppLoaded } from "../PageLoader";
import { ChevronLeftIcon, ChevronRightIcon, ShieldCheckIcon } from "../icons";

/**
 * Hero slider (slides come from Django admin). Split into pieces that share state through context so the
 * server-rendered Hero keeps its layout: <HeroSliderProvider> wraps the card, <HeroBackgrounds> crossfades
 * the photos, <HeroText> stacks every slide's text in one grid cell (no height jump) and fades in the active slide's text, <HeroControls> shows progress bars.
 * Autoplay starts after the page loader, waits on hover / keyboard focus / hidden tab.
 * With a single slide it renders exactly like a static hero (no controls, no timer).
 */
const DURATION_MS = 10000;

type Ctx = {
  active: number;
  count: number;
  go: (i: number) => void;
  setHold: (key: string, on: boolean) => void;
  progressRef: React.RefObject<HTMLSpanElement | null>;
  /** Callback ref for extra timer lines (several controls can show the same timer). */
  trackProgress: (el: HTMLSpanElement | null) => void;
};
const SliderContext = createContext<Ctx | null>(null);
export const useSlider = () => {
  const ctx = useContext(SliderContext);
  if (!ctx) throw new Error("Hero slider parts must be inside <HeroSliderProvider>");
  return ctx;
};

export function HeroSliderProvider({ count, children }: { count: number; children: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const holds = useRef(new Set<string>()); // hover / focus / hidden tab / loader
  const elapsed = useRef(0);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const progressEls = useRef(new Set<HTMLSpanElement>());
  const trackProgress = useCallback((el: HTMLSpanElement | null) => {
    // drop lines that left the page, then add the new one
    for (const e of progressEls.current) if (!e.isConnected) progressEls.current.delete(e);
    if (el) progressEls.current.add(el);
  }, []);

  const go = useCallback(
    (i: number) => {
      elapsed.current = 0;
      setActive(((i % count) + count) % count);
    },
    [count],
  );
  const setHold = useCallback((key: string, on: boolean) => {
    if (on) holds.current.add(key);
    else holds.current.delete(key);
  }, []);

  // timer: rAF loop that only advances while nothing holds it
  useEffect(() => {
    if (count < 2) return;
    holds.current.add("loader");
    const stopWaiting = onAppLoaded(() => holds.current.delete("loader"));
    const onVisibility = () => setHold("hidden", document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      if (holds.current.size === 0) elapsed.current += dt;
      const fill = `scaleX(${Math.min(1, elapsed.current / DURATION_MS)})`;
      if (progressRef.current) progressRef.current.style.transform = fill;
      for (const el of progressEls.current) el.style.transform = fill;
      if (elapsed.current >= DURATION_MS) {
        elapsed.current = 0;
        setActive((a) => (a + 1) % count);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      stopWaiting();
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [count, setHold]);

  return (
    <SliderContext.Provider
      value={{ active, count, go, setHold, progressRef, trackProgress }}
    >
      {children}
    </SliderContext.Provider>
  );
}

/** Crossfading background photos (first one preloaded for LCP). A slide without a photo shows the brand gradient. */
export function HeroBackgrounds({ slides }: { slides: HeroSlide[] }) {
  const { active } = useSlider();
  return (
    <>
      {slides.map((s, i) => (
        <div
          key={s.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${i === active ? "opacity-100" : "opacity-0"}`}
        >
          {s.image ? (
            <Image
              src={s.image}
              alt=""
              fill
              sizes="100vw"
              {...(i === 0 ? { preload: true } : { loading: "lazy" as const })}
              className="object-cover"
            />
          ) : (
            <>
              <div className="absolute inset-0 bg-linear-to-br from-secondary via-brand to-brand-dark" />
              <div className="bg-grid-light absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
            </>
          )}
        </div>
      ))}
    </>
  );
}

/** Badge, title and description of every slide, stacked; only the active one is visible. */
export function HeroText({ slides }: { slides: HeroSlide[] }) {
  const { active, count, go, setHold } = useSlider();
  const touchX = useRef<number | null>(null);

  return (
    <div
      className="grid"
      aria-roledescription={count > 1 ? "carousel" : undefined}
      onMouseEnter={() => setHold("hover", true)}
      onMouseLeave={() => setHold("hover", false)}
      onFocus={() => setHold("focus", true)}
      onBlur={() => setHold("focus", false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null || count < 2) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      {slides.map((s, i) => {
        const on = i === active;
        const Title = i === 0 ? "h1" : "p"; // one H1 for SEO: the first slide's title
        return (
          <div
            key={s.id}
            role={count > 1 ? "group" : undefined}
            aria-roledescription={count > 1 ? "slide" : undefined}
            aria-label={count > 1 ? `${i + 1} of ${count}` : undefined}
            aria-hidden={!on || undefined}
            className={`[grid-area:1/1] transition-opacity duration-500 ${on ? "opacity-100" : "pointer-events-none invisible opacity-0"}`}
          >
            {s.badge && (
              <p
                className={`inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 py-1 pl-1 pr-3.5 text-xs font-medium backdrop-blur-md sm:text-sm ${on ? "animate-fade-up" : ""}`}
              >
                <span className="relative grid h-6 w-6 place-items-center rounded-full bg-secondary text-white">
                                    <ShieldCheckIcon className="relative h-3.5 w-3.5" />
                </span>
                {s.badge}
              </p>
            )}
            <Title
              id={i === 0 ? "hero-title" : undefined}
              className={`mt-4 font-display text-[1.85rem] font-medium leading-[1.12] sm:mt-5 tracking-[-0.02em] [text-wrap:balance] sm:text-[2.75rem] lg:text-[3.25rem] ${on ? "animate-fade-up [animation-delay:150ms]" : ""}`}
            >
              {s.title}{" "}
              {s.highlight && <span className="text-secondary-light">{s.highlight}</span>}
            </Title>
            {s.description && (
              <p
                className={`mt-4 line-clamp-3 max-w-lg text-[15px] leading-relaxed text-white/80 sm:mt-5 sm:line-clamp-none sm:text-base ${on ? "animate-fade-up [animation-delay:600ms]" : ""}`}
              >
                {s.description}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** One side arrow: a large thin chevron, no box; a soft shadow keeps it visible on any photo, lime on hover. */
const SIDE_ARROW =
  "absolute z-10 grid h-14 w-10 -translate-y-1/2 place-items-center text-white [filter:drop-shadow(0_2px_6px_rgb(0_0_0/0.55))] transition hover:text-accent focus-visible:text-accent sm:h-16 sm:w-12";

/**
 * Previous / next arrows on the left and right edges of the photo hero, halfway down the photo
 * (phones and tablets: the photo fills the top two thirds of the card). Hidden when there is only one slide.
 */
export function HeroArrows() {
  const { active, count, go, setHold } = useSlider();
  if (count < 2) return null;
  const hold = {
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setHold("hover", true),
    onPointerLeave: () => setHold("hover", false),
  };
  return (
    <>
      <button
        type="button"
        onClick={() => go(active - 1)}
        aria-label={`Previous slide (slide ${active + 1} of ${count})`}
        className={`${SIDE_ARROW} left-1 top-[33%] sm:left-3 lg:left-4 lg:top-1/2`}
        {...hold}
      >
        <ChevronLeftIcon className="h-9 w-9 sm:h-11 sm:w-11" strokeWidth={1.5} />
      </button>
      <button
        type="button"
        onClick={() => go(active + 1)}
        aria-label={`Next slide (slide ${active + 1} of ${count})`}
        className={`${SIDE_ARROW} right-1 top-[33%] sm:right-3 lg:right-4 lg:top-1/2`}
        {...hold}
      >
        <ChevronRightIcon className="h-9 w-9 sm:h-11 sm:w-11" strokeWidth={1.5} />
      </button>
    </>
  );
}

/** Progress bars (click to jump; older hero designs). Hidden when there is only one slide. */
export function HeroControls({ className = "mt-5 animate-fade-up sm:mt-7 [animation-delay:850ms]" }: { className?: string }) {
  const { active, count, go, setHold, progressRef } = useSlider();
  if (count < 2) return null;
  return (
    <div
      className={`flex items-center gap-3 ${className}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHold("hover", true)}
      onPointerLeave={() => setHold("hover", false)}
    >
      <div className="flex items-center gap-1.5" role="group" aria-label="Choose slide">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show slide ${i + 1} of ${count}`}
            aria-current={i === active || undefined}
            className="group relative h-6 w-6 sm:w-7"
          >
            <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/25 transition group-hover:bg-white/40">
              <span
                key={i === active ? "on" : "off"} // new element each time, so the timer's fill never sticks
                ref={i === active ? progressRef : undefined}
                className="absolute inset-0 origin-left rounded-full bg-accent"
                style={{ transform: i < active ? "scaleX(1)" : "scaleX(0)" }} // active bar: filled by the timer
              />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
