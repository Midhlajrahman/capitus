"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { ArrowRightIcon, AwardIcon, BriefcaseIcon, ChevronDownIcon, PhoneIcon } from "./icons";
import { useContact } from "./ContactProvider";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";

/*
 * ONE header for the whole site (rendered in the root layout, fixed to the top).
 *  - At the top of the page it is transparent with white text, over the dark hero/banner card.
 *  - Once the user scrolls it MORPHS (same element, animated) into a white frosted-glass bar with
 *    navy text, rounded bottom corners, a phone link and a reading-progress line.
 * Pages must start with a dark card (hero / page banner) that reserves space for it.
 */
const nav = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Courses", href: "/courses" },
  { label: "Insights", href: "/blog" },
];
const MORPH_AFTER = 24; // px scrolled

/** "Courses" dropdown: one column per course type (from Django, passed in by the root layout). */
export type CourseMenu = {
  type: string;
  href: string;
  blurb: string;
  courses: { title: string; href: string }[];
}[];
const MENU_LIMIT = 5; // courses listed per type; the rest via "View all"

export function Header({ courseMenu }: { courseMenu: CourseMenu }) {
  // The URL path is request data on dynamic routes (/courses/[slug]); the static shell gets the header
  // without an active link, and the real path fills it in.
  return (
    <Suspense fallback={<HeaderBar pathname={null} courseMenu={courseMenu} />}>
      <HeaderWithPath courseMenu={courseMenu} />
    </Suspense>
  );
}

function HeaderWithPath({ courseMenu }: { courseMenu: CourseMenu }) {
  return <HeaderBar pathname={usePathname()} courseMenu={courseMenu} />;
}

/** Close the hover/focus dropdown after a choice (focus would otherwise keep it open). */
const releaseFocus = () => (document.activeElement as HTMLElement | null)?.blur();

function CoursesDropdown({ menu }: { menu: CourseMenu }) {
  const contact = useContact();
  const icons = [AwardIcon, BriefcaseIcon];

  return (
    <div
      onKeyDown={(e) => e.key === "Escape" && releaseFocus()}
      className={`invisible absolute left-1/2 top-full z-40 -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition duration-200 group-hover/courses:visible group-hover/courses:translate-y-0 group-hover/courses:opacity-100 group-focus-within/courses:visible group-focus-within/courses:translate-y-0 group-focus-within/courses:opacity-100 motion-reduce:transition-none ${
        menu.length > 1 ? "w-[44rem]" : "w-[24rem]"
      }`}
    >
      <div className="overflow-hidden rounded-card bg-white text-ink shadow-[0_30px_70px_-30px_rgba(4,0,76,0.5)] ring-1 ring-line">
        <div className={`grid divide-x divide-line ${menu.length > 1 ? "grid-cols-2" : ""}`}>
          {menu.map((t, i) => {
            const Icon = icons[i % icons.length];
            return (
              <div key={t.href} className="flex flex-col p-5">
                {/* column header: the type itself is a link to its page */}
                <Link href={t.href} onClick={releaseFocus} className="group/type flex items-start gap-3 rounded-xl">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-inner bg-brand-soft text-secondary transition group-hover/type:bg-brand group-hover/type:text-white">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="font-display text-base font-semibold transition group-hover/type:text-secondary">{t.type}</span>
                      <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-semibold text-muted ring-1 ring-line">
                        {t.courses.length}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-muted">{t.blurb}</span>
                  </span>
                </Link>

                <ul className="mt-4 border-t border-line pt-2">
                  {t.courses.slice(0, MENU_LIMIT).map((c) => (
                    <li key={c.href}>
                      <Link
                        href={c.href}
                        onClick={releaseFocus}
                        className="group/item -mx-2 flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm text-ink/80 transition hover:bg-brand-soft hover:text-secondary"
                      >
                        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-line transition group-hover/item:bg-secondary" />
                        <span className="truncate">{c.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>

                <Link
                  href={t.href}
                  onClick={releaseFocus}
                  className="group/all mt-auto inline-flex w-fit items-center gap-1.5 pt-3 text-sm font-semibold text-secondary transition hover:text-ink"
                >
                  {t.courses.length > MENU_LIMIT ? `View all ${t.courses.length} courses` : "View all"}
                  <ArrowRightIcon className="h-3.5 w-3.5 transition group-hover/all:translate-x-0.5" />
                </Link>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line bg-surface px-5 py-3 text-sm">
          <span className="text-muted">Need help choosing a course?</span>
          <a href={`tel:${contact.phone.tel}`} className="inline-flex items-center gap-2 text-muted transition hover:text-ink">
            <PhoneIcon className="h-3.5 w-3.5 text-secondary" />
            Call <span className="font-semibold text-ink">{contact.phone.display}</span>
          </a>
        </div>
      </div>
    </div>
  );
}

function HeaderBar({ pathname, courseMenu }: { pathname: string | null; courseMenu: CourseMenu }) {
  const contact = useContact();
  const isActive = (href: string) =>
    pathname !== null && (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null); // written directly: no re-render per scroll frame

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > MORPH_AFTER); // React skips the re-render when the value is unchanged
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Inner pages have a light page header, so the bar is white (dark text) from the start; on the home page
  // it is transparent over the hero photo until the visitor scrolls (and white from the start if there is no hero).
  const [noHero, setNoHero] = useState(false);
  useEffect(() => {
    // after render, so the server HTML and the first client render match
    const id = requestAnimationFrame(() => setNoHero(!document.querySelector("[data-hero]")));
    return () => cancelAnimationFrame(id);
  }, [pathname]);
  const solid = scrolled || pathname !== "/" || noHero;

  const ease = "duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
  const navItem = `rounded-inner px-5 py-2 text-[15px] font-medium transition ${ease} ${
    solid ? "text-ink/75 hover:bg-brand-soft hover:text-ink" : "text-white/85 hover:bg-white/10 hover:text-white"
  }`;

  return (
    <header className="fixed inset-x-0 top-0 z-50 sm:px-4">
      <div
        className={`relative border border-t-0 transition-[background-color,border-color,box-shadow,padding] ${ease} ${
          solid
            ? "border-line/80 bg-white/75 pt-0 shadow-[0_18px_40px_-22px_rgba(4,0,76,0.35)] backdrop-blur-lg backdrop-saturate-150"
            : "border-transparent bg-transparent pt-8 shadow-none sm:pt-10"
        }`}
      >
        <div
          className={`flex items-center justify-between gap-3 px-4 transition-[height] sm:px-10 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-12 ${ease} ${
            solid ? "h-[4.75rem] lg:h-[5.25rem]" : "h-14"
          }`}
        >
          {/* logo: white wordmark at the top, crossfades to the navy one on the white bar */}
          <Link href="/" aria-label={site.name} className="relative justify-self-start rounded-md">
            <span className={`block transition-opacity ${ease} ${solid ? "opacity-0" : "opacity-100"}`}>
              <Logo variant="light" eager className="h-6 w-auto sm:h-7" />
            </span>
            <span
              aria-hidden
              className={`absolute inset-0 transition-opacity ${ease} ${solid ? "opacity-100" : "opacity-0"}`}
            >
              <Logo variant="dark" eager className="h-6 w-auto sm:h-7" />
            </span>
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul
              className={`flex items-center gap-1 rounded-card p-1.5 ring-1 transition-[background-color,box-shadow] ${ease} ${
                solid ? "bg-surface ring-line" : "bg-white/10 ring-white/15 backdrop-blur-md"
              }`}
            >
              {nav.map((l) => {
                const active = isActive(l.href);
                const dropdown = courseMenu.length > 0;
                const itemClass = `flex items-center gap-1.5 ${
                  active
                    ? `rounded-inner px-5 py-2 text-[15px] font-medium shadow-sm transition ${ease} ${solid ? "bg-brand text-white" : "bg-white text-ink"}`
                    : navItem
                }`;
                if (l.href === "/courses") {
                  // no all-courses page: "Courses" only opens the menu of course types (hover, focus or tap)
                  if (!dropdown) return null;
                  return (
                    <li key={l.href} className="group/courses relative">
                      <button type="button" aria-haspopup="true" className={`${itemClass} cursor-default`}>
                        {l.label}
                        <ChevronDownIcon
                          aria-hidden
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover/courses:rotate-180 group-focus-within/courses:rotate-180"
                        />
                      </button>
                      <CoursesDropdown menu={courseMenu} />
                    </li>
                  );
                }
                return (
                  <li key={l.href}>
                    <Link href={l.href} aria-current={pathname === l.href ? "page" : undefined} className={itemClass}>
                      {l.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center justify-end gap-2 sm:gap-4">
            {/* phone link fades/slides in once morphed (wide screens) */}
            <a
              href={`tel:${contact.phone.tel}`}
              tabIndex={solid ? undefined : -1}
              aria-hidden={!solid}
              className={`hidden items-center gap-2.5 overflow-hidden text-sm text-ink transition-all hover:text-secondary xl:inline-flex ${ease} ${
                solid ? "max-w-60 opacity-100" : "pointer-events-none max-w-0 translate-x-3 opacity-0"
              }`}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-inner bg-brand-soft text-secondary">
                <PhoneIcon className="h-4 w-4" />
              </span>
              <span className="whitespace-nowrap leading-tight">
                <span className="block text-[11px] text-muted">Call us</span>
                <span className="block font-semibold">{contact.phone.display}</span>
              </span>
            </a>

            <Link
              href="/contact"
              className={`glass-btn cut group inline-flex items-center gap-2.5 whitespace-nowrap bg-accent px-4 py-2.5 text-sm font-semibold text-brand-dark transition hover:bg-accent-dark sm:px-5 sm:py-3 sm:text-[15px] ${ease}`}
            >
              Contact Us
              <ArrowRightIcon className="h-4 w-4 -rotate-45 transition group-hover:rotate-0" />
            </Link>

            <MobileMenu
              links={[...nav, { label: "Contact Us", href: "/contact" }]}
              courseMenu={courseMenu}
              pathname={pathname}
              isActive={isActive}
              buttonClass={`cursor-pointer rounded-inner p-2.5 transition lg:hidden ${ease} ${
                solid ? "text-ink hover:bg-brand-soft" : "text-white hover:bg-white/10"
              }`}
            />
          </div>
        </div>

        {/* reading progress (solid only; inset to follow the rounded corners) */}
        <div
          aria-hidden
          className={`absolute inset-x-7 bottom-0 h-0.5 overflow-hidden rounded-full bg-brand/5 transition-opacity ${ease} ${
            solid ? "opacity-100" : "opacity-0"
          }`}
        >
          <div
            ref={progressRef}
            className="h-full origin-left scale-x-0 rounded-full bg-linear-to-r from-secondary to-secondary-light"
          />
        </div>
      </div>
    </header>
  );
}
