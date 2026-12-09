"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { HeroSlide } from "@/lib/cms";
import { onAppLoaded } from "../PageLoader";
import { ShieldCheckIcon } from "../icons";

/**
 * Hero slider (slides come from Django admin). Split into pieces that share state through context so the
 * server-rendered Hero keeps its layout: <HeroSliderProvider> wraps the card, <HeroBackgrounds> crossfades
 * the photos, <HeroText> stacks every slide's text in one grid cell (no height jump) and replays the
 * word-by-word title animation on the active slide, <HeroControls> shows progress bars + pause.
 * Autoplay starts after the page loader, pauses on hover / keyboard focus / hidden tab / pause button.
 * With a single slide it renders exactly like a static hero (no controls, no timer).
 */
const DURATION_MS = 6500;

type Ctx = {
  active: number;
  count: number;
  paused: boolean;
  go: (i: number) => void;
  togglePause: () => void;
  setHold: (key: string, on: boolean) => void;
  progressRef: React.RefObject<HTMLSpanElement | null>;
};
const SliderContext = createContext<Ctx | null>(null);
const useSlider = () => {
  const ctx = useContext(SliderContext);
  if (!ctx) throw new Error("Hero slider parts must be inside <HeroSliderProvider>");
  return ctx;
};

export function HeroSliderProvider({ count, children }: { count: number; children: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const holds = useRef(new Set<string>()); // hover / focus / hidden tab / loader
  const elapsed = useRef(0);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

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
      if (!pausedRef.current && holds.current.size === 0) elapsed.current += dt;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${Math.min(1, elapsed.current / DURATION_MS)})`;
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
      value={{ active, count, paused, go, togglePause: () => setPaused((p) => !p), setHold, progressRef }}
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
              className="animate-hero-photo object-cover will-change-transform"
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
        const words = [
          ...s.title.split(/\s+/).filter(Boolean).map((t) => ({ t, hl: false })),
          ...s.highlight.split(/\s+/).filter(Boolean).map((t) => ({ t, hl: true })),
        ];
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
                  <span aria-hidden className="absolute inset-0 animate-ping-soft rounded-full bg-secondary/70" />
                  <ShieldCheckIcon className="relative h-3.5 w-3.5" />
                </span>
                {s.badge}
              </p>
            )}
            <Title
              id={i === 0 ? "hero-title" : undefined}
              className="mt-5 font-display text-[2.1rem] font-medium leading-[1.1] tracking-[-0.02em] [text-wrap:balance] sm:text-[2.75rem] lg:text-[3.25rem]"
            >
              {words.map((w, j) => (
                <span key={j}>
                  <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-top">
                    <span
                      className={`inline-block ${on ? "animate-word-up" : ""}`}
                      style={on ? { animationDelay: `${100 + j * 70}ms` } : undefined}
                    >
                      {w.hl ? <span className="text-shine animate-shine [animation-delay:1.6s]">{w.t}</span> : w.t}
                    </span>
                  </span>{" "}
                </span>
              ))}
            </Title>
            {s.description && (
              <p
                className={`mt-5 max-w-lg text-[15px] leading-relaxed text-white/80 sm:text-base ${on ? "animate-fade-up [animation-delay:600ms]" : ""}`}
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

/** Progress bars (click to jump) + pause/play. Hidden when there is only one slide. */
export function HeroControls() {
  const { active, count, paused, go, togglePause, setHold, progressRef } = useSlider();
  if (count < 2) return null;
  return (
    <div
      className="mt-7 flex animate-fade-up items-center gap-3 [animation-delay:850ms]"
      onMouseEnter={() => setHold("hover", true)}
      onMouseLeave={() => setHold("hover", false)}
    >
      <div className="flex items-center gap-2" role="group" aria-label="Choose slide">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show slide ${i + 1} of ${count}`}
            aria-current={i === active || undefined}
            className="group relative h-6 w-10 sm:w-14"
          >
            <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/25 transition group-hover:bg-white/40">
              <span
                ref={i === active ? progressRef : undefined}
                className="absolute inset-0 origin-left rounded-full bg-accent"
                style={{ transform: i < active ? "scaleX(1)" : "scaleX(0)" }} // active bar: filled by the timer
              />
            </span>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={togglePause}
        aria-label={paused ? "Play slides" : "Pause slides"}
        className="grid h-8 w-8 place-items-center rounded-full bg-white/10 ring-1 ring-white/25 backdrop-blur-md transition hover:bg-white hover:text-ink"
      >
        {paused ? (
          <span aria-hidden className="ml-0.5 h-0 w-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-current" />
        ) : (
          <span aria-hidden className="flex gap-[3px]">
            <span className="h-2.5 w-[3px] rounded-sm bg-current" />
            <span className="h-2.5 w-[3px] rounded-sm bg-current" />
          </span>
        )}
      </button>
    </div>
  );
}
