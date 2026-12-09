"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { onAppLoaded } from "../PageLoader";

/**
 * Counts a number up from 0 (e.g. 0 → 500) once the page loader has gone and the number is in view.
 * The server HTML holds the FINAL value (SEO / no-JS) but it stays hidden until this component hydrates
 * and resets it to 0, so the real value never flashes before the count starts (a <noscript> rule in the
 * root layout shows it when JS is off).
 * The digits are written straight to the DOM (no React state), so counting causes no re-renders.
 * A number counting is not "motion" in the vestibular sense, so it also runs under prefers-reduced-motion.
 */
export function CountUp({ to, delay = 0, duration = 2000 }: { to: number; delay?: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  // before paint: show 0 and reveal the number (it is hidden until JS takes over, see globals.css)
  useLayoutEffect(() => {
    if (!ref.current) return;
    ref.current.textContent = "0";
    ref.current.dataset.ready = "true";
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let startTimer = 0;
    let stepTimer = 0;
    let io: IntersectionObserver | undefined;

    const run = () => {
      const start = Date.now();
      const step = () => {
        const t = Math.min(1, (Date.now() - start) / duration);
        el.textContent = String(Math.round(to * (1 - Math.pow(1 - t, 3)))); // ease-out cubic
        if (t < 1) stepTimer = window.setTimeout(step, 16);
      };
      step();
    };

    const stopWaiting = onAppLoaded(() => {
      io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          io?.disconnect();
          startTimer = window.setTimeout(run, delay);
        },
        { threshold: 0.3 },
      );
      io.observe(el);
    });

    return () => {
      stopWaiting();
      io?.disconnect();
      clearTimeout(startTimer);
      clearTimeout(stepTimer);
      el.textContent = String(to); // leave the real value if unmounted mid-count
    };
  }, [to, delay, duration]);

  return (
    <span ref={ref} data-countup className="tabular-nums">
      {to}
    </span>
  );
}
