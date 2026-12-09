"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { onAppLoaded } from "./PageLoader";

/**
 * Site-wide scroll reveal. Content below the hero glides up into place as it enters the viewport:
 * section headings, intro text, and the items of every card/list grid (staggered one after another).
 * Elements opt in automatically (see SELECTOR) or explicitly with `data-reveal`.
 * Purely progressive: without JS nothing is hidden (the hidden state needs <html data-reveal-ready>).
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

export function RevealOnScroll() {
  const pathname = usePathname();

  useEffect(() => {
    // This component sits in the root layout, which hydrates BEFORE the page's own (streamed) content.
    // Tagging page elements while they are still un-hydrated makes React report a hydration mismatch,
    // so wait until the loading screen has gone (the page has hydrated behind it) plus a frame.
    let cleanup = () => {};
    let frame = 0;
    const stopWaiting = onAppLoaded(() => {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          cleanup = setup();
        });
      });
    });
    return () => {
      stopWaiting();
      cancelAnimationFrame(frame);
      cleanup();
    };
  }, [pathname]);

  return null;
}

function setup(): () => void {
    const root = document.documentElement;
    const els = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR)).filter(
      (el) => !el.closest("#main-content") && !el.closest("[data-no-reveal]"),
    );

    // stagger siblings: 2nd card waits a little, 3rd a little more…
    for (const el of els) {
      if (el.dataset.revealState || el.dataset.revealed) continue;
      const parent = el.parentElement;
      const index = parent ? Array.prototype.indexOf.call(parent.children, el) : 0;
      el.style.setProperty("--reveal-delay", `${Math.min(index, 6) * 80}ms`);
      el.dataset.revealState = "hidden";
    }
    root.dataset.revealReady = "true";

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.dataset.revealState = "shown";
          io.unobserve(el);
          // once revealed, hand the element back to its own styles (its hover transitions etc.)
          const delay = parseInt(el.style.getPropertyValue("--reveal-delay")) || 0;
          window.setTimeout(() => {
            delete el.dataset.revealState;
            el.dataset.revealed = "true";
            el.style.removeProperty("--reveal-delay");
          }, delay + 900);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    els.forEach((el) => el.dataset.revealState === "hidden" && io.observe(el));

    return () => io.disconnect();
}
