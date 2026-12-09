"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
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

function setupReveal(): () => void {
  const root = document.documentElement;
  const timers: number[] = [];
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        el.dataset.revealState = "shown";
        io.unobserve(el);
        // once revealed, hand the element back to its own styles (its hover transitions etc.)
        const delay = parseInt(el.style.getPropertyValue("--reveal-delay")) || 0;
        timers.push(
          window.setTimeout(() => {
            delete el.dataset.revealState;
            delete el.dataset.revealVariant;
            el.dataset.revealed = "true";
            el.style.removeProperty("--reveal-delay");
          }, delay + 1200),
        );
      }
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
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
      el.style.setProperty("--reveal-delay", `${Math.min(index, 6) * 90}ms`);
      el.dataset.revealVariant = variantFor(el);
      el.dataset.revealState = "hidden";
      io.observe(el);
    }
    if (pending && ++attempts < 60) timers.push(window.setTimeout(tag, 250));
  };
  tag();

  return () => {
    io.disconnect();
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
