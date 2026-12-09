"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect } from "react";
import { onAppLoaded } from "./PageLoader";

/**
 * Site-wide scroll effects:
 *
 * 1. Reveal: content below the hero animates into place as it enters the viewport — headings blur in,
 *    photo cards wipe open, other items glide up, siblings one after another. Elements opt in automatically
 *    (see SELECTOR) or explicitly with `data-reveal` / `data-reveal="left|right|zoom|blur|clip|up"`.
 *    `data-no-reveal` on an ancestor opts out. Without JS nothing is hidden (needs <html data-reveal-ready>).
 *
 * 2. Parallax: `data-parallax="0.2"` moves an element at a different speed from the page while it is
 *    on screen (positive = slower than the page, negative = faster). Skipped under prefers-reduced-motion.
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

const VARIANTS = new Set(["up", "left", "right", "zoom", "blur", "clip"]);

function variantFor(el: HTMLElement): string {
  const explicit = el.getAttribute("data-reveal");
  if (explicit && VARIANTS.has(explicit)) return explicit;
  if (el.tagName === "H2") return "blur";
  if (el.tagName === "LI" && el.querySelector("img, [role='img']")) return "clip";
  if (el.tagName === "DETAILS") return "right";
  if (el.tagName === "FORM") return "zoom";
  return "up";
}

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
          cleanups.push(setupReveal(), setupParallax());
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
const FAST_SCROLL = 1600;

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
      const vh = window.innerHeight;
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        const box = entry.boundingClientRect;
        if (!entry.isIntersecting) {
          // scrolled straight past it (fast scroll / jump link): show it at once, no animation
          if (box.bottom < 0) showNow(el);
          continue;
        }
        if (currentSpeed() > FAST_SCROLL) {
          showNow(el);
          continue;
        }
        io.unobserve(el);
        // Normally this fires just BEFORE the element scrolls into view (see rootMargin), so the animation
        // is under way as it appears. If it is already well on screen (fast scrolling), skip the stagger.
        if (box.top < vh * 0.75) el.style.setProperty("--reveal-delay", "0ms");
        el.dataset.revealState = "shown";
        const delay = parseInt(el.style.getPropertyValue("--reveal-delay")) || 0;
        finish(el, delay + 900);
      }
    },
    // start 15% of a screen below the fold, as soon as any part is inside that zone
    { rootMargin: "0px 0px 15% 0px", threshold: 0 },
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
      if (!isHydrated(el)) {
        pending++;
        continue;
      }
      // stagger siblings: 2nd card waits a little, 3rd a little more…
      const parent = el.parentElement;
      const index = parent ? Array.prototype.indexOf.call(parent.children, el) : 0;
      el.style.setProperty("--reveal-delay", `${Math.min(index, 4) * 70}ms`);
      el.dataset.revealVariant = variantFor(el);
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

function setupParallax(): () => void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const all = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
  if (!all.length) return () => {};
  const els: HTMLElement[] = [];

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    // pick up elements as React hydrates them (see isHydrated)
    if (els.length < all.length) for (const el of all) if (!els.includes(el) && isHydrated(el)) els.push(el);
    for (const el of els) {
      // measure the (untransformed) parent so the element's own movement doesn't feed back
      const box = (el.parentElement ?? el).getBoundingClientRect();
      if (box.bottom < -200 || box.top > vh + 200) continue;
      const speed = parseFloat(el.dataset.parallax || "0");
      const offset = box.top + box.height / 2 - vh / 2; // 0 when centred in the viewport
      el.style.transform = `translate3d(0, ${(-offset * speed).toFixed(1)}px, 0)`;
    }
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    els.forEach((el) => (el.style.transform = ""));
  };
}
