"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";

/**
 * Lightweight carousel: native horizontal scroll-snap (swipe/trackpad/keyboard work without JS),
 * plus prev/next buttons that scroll by one card. Cards are server-rendered children.
 */
export function TestimonialCarousel({ children, label }: { children: ReactNode; label: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      setAtStart(el.scrollLeft <= 4);
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 16), behavior: "smooth" });
  };

  const btn =
    "absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-ink shadow-md transition hover:border-secondary hover:text-secondary disabled:pointer-events-none disabled:opacity-0 sm:grid";

  return (
    <div className="relative" role="region" aria-roledescription="carousel" aria-label={label}>
      <button type="button" onClick={() => scroll(-1)} disabled={atStart} aria-label="Previous reviews" className={`${btn} -left-3 lg:-left-6`}>
        <ChevronLeftIcon className="h-5 w-5" />
      </button>
      <ul
        ref={track}
        tabIndex={0}
        className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-1 pb-4 pt-1 [scrollbar-width:none] focus-visible:outline-offset-4 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
      <button type="button" onClick={() => scroll(1)} disabled={atEnd} aria-label="Next reviews" className={`${btn} -right-3 lg:-right-6`}>
        <ChevronRightIcon className="h-5 w-5" />
      </button>
    </div>
  );
}
