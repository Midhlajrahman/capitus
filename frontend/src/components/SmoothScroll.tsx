"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/** Fast start, long soft landing: the classic "smooth scroll" feel. */
const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Smooth "inertia" scrolling for mouse wheels / trackpads (Lenis). Touch screens keep their native scrolling.
 * Lenis drives the real window scroll, so scroll listeners, sticky elements and IntersectionObservers keep
 * working, and in-page links (#about, #courses…) glide to their target (honouring scroll-padding-top).
 *
 * respectReducedMotion is off on purpose (client request): the glide only ever follows the visitor's own
 * scrolling, and Windows ships with "Animation effects" off on many PCs, which would silently disable it.
 * The site's other large motion (parallax, floating, sliding) still honours prefers-reduced-motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2, // seconds each wheel movement eases over
      easing: easeOutExpo,
      wheelMultiplier: 1,
      anchors: true,
      autoRaf: true,
      respectReducedMotion: false,
      // elements that scroll on their own opt out with data-lenis-prevent(-horizontal), e.g. the carousel
    });
    return () => lenis.destroy();
  }, []);

  return null;
}
