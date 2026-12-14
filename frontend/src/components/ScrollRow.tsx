"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Sideways row of cards (Team on the About page, Placements on the home page): the <li>s are passed in, each with
 * its own width and `snap-start`.
 *  - scrolls by itself, one card every few seconds, going back to the start after the last one; it pauses while the
 *    row is pointed at, touched, focused or off screen, and for a few seconds after the visitor moves it;
 *  - swipe on touch screens, drag with a mouse;
 *  - dots underneath: one per stop, the current one long; click a dot to jump there.
 * Dots and auto-scroll only appear when the cards do not all fit.
 */
export function ScrollRow({
  children,
  label,
  className = "mt-10 lg:mt-14",
}: {
  children: React.ReactNode;
  /** What the dots move through, for screen readers, e.g. "team members". */
  label: string;
  className?: string;
}) {
  const row = useRef<HTMLUListElement>(null);
  const [stops, setStops] = useState(1);
  const [active, setActive] = useState(0);
  const holds = useRef(new Set<string>());
  const hold = (key: string, on: boolean) => (on ? holds.current.add(key) : holds.current.delete(key));
  const lastManual = useRef(0);

  /** Width of one card plus the gap: the distance between stops. */
  const cardStep = () => {
    const el = row.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return 1;
    return first.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
  };

  const measure = useCallback(() => {
    const el = row.current;
    if (!el) return;
    const s = cardStep();
    const max = el.scrollWidth - el.clientWidth;
    const count = max > 2 ? Math.ceil(max / s - 0.05) + 1 : 1;
    setStops(count);
    setActive(el.scrollLeft >= max - 2 ? count - 1 : Math.round(el.scrollLeft / s));
  }, []);

  const go = useCallback((i: number) => {
    row.current?.scrollTo({ left: i * cardStep(), behavior: "smooth" });
  }, []);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  // auto-scroll (not switched off for "reduce motion": Windows reports that whenever its animations are off; it is slow
  // and stops as soon as the visitor points at, touches or focuses the row)
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => hold("offscreen", !e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    hold("offscreen", true);
    const timer = window.setInterval(() => {
      if (holds.current.size > 0 || Date.now() - lastManual.current < 6000) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 2) return;
      if (el.scrollLeft >= max - 2) el.scrollTo({ left: 0, behavior: "smooth" });
      else el.scrollBy({ left: cardStep(), behavior: "smooth" });
    }, 3500);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, []);

  // mouse: drag the row sideways (touch screens swipe natively)
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const onPointerDown = (e: React.PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.dataset.dragging = "true"; // snapping off while dragging (see className)
    }
    if (d.moved) e.currentTarget.scrollLeft = d.left - dx;
  };
  const endDrag = (e: React.PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    lastManual.current = Date.now();
    const el = e.currentTarget;
    delete el.dataset.dragging;
    // settle on the nearest card
    el.scrollTo({ left: Math.round(el.scrollLeft / cardStep()) * cardStep(), behavior: "smooth" });
    // a drag never opens a link (LinkedIn) under the pointer
    const stop = (ev: MouseEvent) => {
      ev.stopPropagation();
      ev.preventDefault();
    };
    window.addEventListener("click", stop, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", stop, { capture: true }), 0);
  };

  return (
    <div
      className={className}
      onPointerEnter={(e) => e.pointerType === "mouse" && hold("hover", true)}
      onPointerLeave={() => hold("hover", false)}
      onTouchStart={() => hold("touch", true)}
      onTouchEnd={() => {
        hold("touch", false);
        lastManual.current = Date.now();
      }}
      onFocus={() => hold("focus", true)}
      onBlur={() => hold("focus", false)}
    >
      <ul
        ref={row}
        onScroll={measure}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        data-lenis-prevent-horizontal
        // cards come in from the side, so the page's scroll-in animation (RevealOnScroll) would leave them faded
        data-no-reveal
        className="-mx-4 flex cursor-grab snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 select-none [scrollbar-width:none] data-[dragging]:cursor-grabbing data-[dragging]:snap-none sm:mx-0 sm:gap-4 sm:px-0 sm:scroll-px-0 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>

      {stops > 1 && (
        <div className="mt-6 flex justify-center gap-1">
          {Array.from({ length: stops }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                lastManual.current = Date.now();
                go(i);
              }}
              aria-label={`Show ${label}, position ${i + 1} of ${stops}`}
              aria-current={i === active ? "true" : undefined}
              className="group/dot grid h-6 place-items-center px-1"
            >
              <span
                className={`block h-2 rounded-full transition-all duration-300 ${
                  i === active ? "w-6 bg-secondary" : "w-2 bg-brand/20 group-hover/dot:bg-brand/40"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
