"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useCallback, useEffect, useRef } from "react";
import { PathnameListener } from "./PathnameListener";

/** Fast start, long soft landing: the classic "smooth scroll" feel. */
const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/** True when a click on this element will make Next navigate to another page of this site. */
function isPageNavigation(e: MouseEvent) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return false;
  const url = new URL(link.href, location.href);
  return url.origin === location.origin && url.pathname !== location.pathname;
}

/**
 * Smooth "inertia" scrolling for mouse wheels / trackpads (Lenis). Touch screens keep their native scrolling.
 * Lenis drives the real window scroll, so scroll listeners, sticky elements and IntersectionObservers keep
 * working, and in-page links (#about, #courses…) glide to their target (honouring scroll-padding-top).
 *
 * Page changes: Lenis keeps its own scroll target, so a glide still running when a link is clicked would carry
 * on into the next page and undo Next's jump to the top (landing the visitor on the footer). The glide is
 * cancelled on click, and Lenis re-syncs to the new page's position and height once the path changes.
 *
 * respectReducedMotion is off on purpose (client request): the glide only ever follows the visitor's own
 * scrolling, and Windows ships with "Animation effects" off on many PCs, which would silently disable it.
 * The site's other large motion (parallax, floating, sliding) still honours prefers-reduced-motion.
 */
export function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);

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
    lenisRef.current = lenis;

    const onClick = (e: MouseEvent) => {
      if (isPageNavigation(e)) lenis.reset(); // stop the glide where it is
    };
    document.addEventListener("click", onClick, true);

    return () => {
      document.removeEventListener("click", onClick, true);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // After Next has rendered (and scrolled) the new page: adopt its scroll position and measure its height.
  const onPathChange = useCallback(() => lenisRef.current?.resize(), []);

  return <PathnameListener onChange={onPathChange} />;
}
