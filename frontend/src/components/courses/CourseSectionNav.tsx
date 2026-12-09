"use client";

import { useEffect, useState } from "react";

export type CourseSection = { id: string; label: string };

/**
 * Section links for the course page: a horizontal row of text links with an underline on the section being
 * read (the last one whose top has passed the upper third of the screen). Scrolls sideways on small screens.
 */
export function CourseSectionNav({ sections }: { sections: CourseSection[] }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el);
    if (els.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight / 3;
      let current = els[0].id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id;
      // at the very bottom, the last section is the one being read even if it is short
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = els[els.length - 1].id;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [sections]);

  if (sections.length < 2) return null;

  return (
    <nav aria-label="On this page" className="-mb-px overflow-x-auto" data-lenis-prevent-horizontal>
      <ul className="flex w-max gap-6 sm:gap-7">
        {sections.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              aria-current={active === s.id ? "location" : undefined}
              className="block whitespace-nowrap border-b-2 border-transparent py-3.5 text-sm font-medium text-muted transition hover:text-ink aria-[current]:border-brand aria-[current]:text-ink"
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
