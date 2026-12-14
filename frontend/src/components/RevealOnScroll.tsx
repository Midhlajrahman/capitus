"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect } from "react";
import { onAppLoaded } from "./PageLoader";

/**
 * Site-wide scroll reveal, played once as content enters the viewport (things arriving together come in one
 * after another). Elements opt in automatically (see SELECTOR) or explicitly with `data-reveal="<variant>"`:
 *   rise (default) cards and blocks lift into place · title (every h2) rises from behind its own baseline
 *   wipe  labels open left to right · photo  uncovers while the picture settles · soft  small fade-up for text
 * The looks live in globals.css ("Scroll reveal"). Inside a revealed element nothing else is revealed separately.
 * `data-no-reveal` on an ancestor opts out. Without JS nothing is hidden (needs <html data-reveal-ready>).
 */
const SELECTOR = [
  "[data-reveal]",
  "main section:not(#main-content) h2",
  "main section:not(#main-content) h2 + p",
  "main section:not(#main-content) ul > li",
  "main section:not(#main-content) dl > div",
  "main section:not(#main-content) details",
  "main section:not(#main-content) form",
].join(",");

/**
 * True once React has hydrated this DOM node (React attaches its internal fiber key to it).
 * Changing attributes on a node BEFORE that makes React report a hydration mismatch, and in dev mode the
 * page's content can hydrate seconds after the layout, so every node is checked individually.
 */
const isHydrated = (el: Element) => Object.keys(el).some((k) => k.startsWith("__reactFiber$"));

export function RevealOnScroll() {
  // Reads the URL path (request data on dynamic routes), so it renders inside Suspense; it outputs nothing anyway.
  return (
    <Suspense fallback={null}>
      <RevealOnScrollEffects />
    </Suspense>
  );
}

function RevealOnScrollEffects() {
  const pathname = usePathname();

  useEffect(() => {
    // This component sits in the root layout, which hydrates BEFORE the page's own (streamed) content.
    // Tagging page elements while they are still un-hydrated makes React report a hydration mismatch,
    // so wait until the loading screen has gone (the page has hydrated behind it) plus a frame.
    const cleanups: (() => void)[] = [];
    let frame = 0;
    const stopWaiting = onAppLoaded(() => {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          cleanups.push(setupReveal());
        });
      });
    });
    return () => {
      stopWaiting();
      cancelAnimationFrame(frame);
      cleanups.forEach((fn) => fn());
    };
  }, [pathname]);

  return null;
}

/** Scrolling faster than this (px per second) shows content at once instead of animating it in. */
const FAST_SCROLL = 3500;

/** Gap between things that arrive together, and how long to wait before handing an element back (ms). */
const STAGGER = 90;
const LONGEST_REVEAL = 1500;

const VARIANTS = ["rise", "title", "wipe", "photo", "soft"];
function variantOf(el: HTMLElement): string {
  const asked = el.dataset.reveal;
  if (asked && VARIANTS.includes(asked)) return asked;
  return el.tagName === "H2" ? "title" : "rise";
}

function setupReveal(): () => void {
  const root = document.documentElement;
  const timers: number[] = [];

  // Current scroll speed (smoothed), so a fast flick never leaves blank space waiting for animations.
  let speed = 0;
  let lastY = window.scrollY;
  let lastT = performance.now();
  const onScroll = () => {
    const now = performance.now();
    const dt = now - lastT;
    if (dt > 0) {
      const v = (Math.abs(window.scrollY - lastY) / dt) * 1000;
      speed = dt > 200 ? v : speed * 0.4 + v * 0.6;
    }
    lastY = window.scrollY;
    lastT = now;
  };
  const currentSpeed = () => (performance.now() - lastT > 150 ? 0 : speed); // stopped scrolling
  window.addEventListener("scroll", onScroll, { passive: true });

  const showNow = (el: HTMLElement) => {
    io.unobserve(el);
    el.dataset.revealInstant = "true";
    el.dataset.revealState = "shown";
    finish(el, 50);
  };
  const finish = (el: HTMLElement, after: number) =>
    timers.push(
      window.setTimeout(() => {
        // hand the element back to its own styles (its hover transitions etc.)
        delete el.dataset.revealState;
        delete el.dataset.revealVariant;
        delete el.dataset.revealInstant;
        el.dataset.revealed = "true";
        el.style.removeProperty("--reveal-delay");
      }, after),
    );

  const io = new IntersectionObserver(
    (entries) => {
      const arrived = new Map<Element | null, number>(); // per parent: how many came in just now
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        const box = entry.boundingClientRect;
        if (!entry.isIntersecting) continue;
        // scrolled straight past it (jump link, End key) or flicking by: show it at once, no animation
        if (box.bottom < 0 || currentSpeed() > FAST_SCROLL) {
          showNow(el);
          continue;
        }
        io.unobserve(el);
        const order = arrived.get(el.parentElement) ?? 0;
        arrived.set(el.parentElement, order + 1);
        const delay = Math.min(order, 5) * STAGGER;
        el.style.setProperty("--reveal-delay", `${delay}ms`);
        el.dataset.revealState = "shown";
        finish(el, delay + LONGEST_REVEAL);
      }
    },
    // Bottom: start once the element is a little way INTO the screen, so the motion is actually seen.
    // Top: everything above the screen counts too, otherwise something jumped past in one go is never reported.
    { rootMargin: "100000px 0px -8% 0px", threshold: 0 },
  );
  root.dataset.revealReady = "true";

  // Tag every hydrated candidate; anything React hasn't hydrated yet is picked up on a later pass.
  let attempts = 0;
  const tag = () => {
    let pending = 0;
    const els = document.querySelectorAll<HTMLElement>(SELECTOR);
    for (const el of els) {
      if (el.dataset.revealState || el.dataset.revealed) continue;
      if (el.closest("#main-content") || el.closest("[data-no-reveal]")) continue;
      if (el.parentElement?.closest(SELECTOR)) continue; // moves with the block it sits in
      if (!isHydrated(el)) {
        pending++;
        continue;
      }
      // Already on screen (or above it): leave it alone, hiding it now would make it blink.
      // Off to the side (cards further along a swipe row): keep it visible, so swiping never shows blanks.
      const box = el.getBoundingClientRect();
      if (box.top < window.innerHeight * 0.92 || box.left >= window.innerWidth) {
        el.dataset.revealed = "true";
        continue;
      }
      el.dataset.revealVariant = variantOf(el);
      el.dataset.revealState = "hidden";
      io.observe(el);
    }
    if (pending && ++attempts < 60) timers.push(window.setTimeout(tag, 250));
  };
  tag();

  return () => {
    io.disconnect();
    window.removeEventListener("scroll", onScroll);
    timers.forEach(clearTimeout);
  };
}
