"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { ArrowRightIcon, MenuIcon, PhoneIcon } from "./icons";
import { Logo } from "./Logo";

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

export function Header() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const menuRef = useRef<HTMLDetailsElement>(null);
  const closeMenu = () => menuRef.current?.removeAttribute("open");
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

  const ease = "duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
  const navItem = `rounded-full px-5 py-2 text-[15px] font-medium transition ${ease} ${
    scrolled ? "text-ink/75 hover:bg-brand-soft hover:text-ink" : "text-white/85 hover:bg-white/10 hover:text-white"
  }`;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 sm:px-4">
      <div
        className={`relative rounded-b-[2rem] border border-t-0 transition-[background-color,border-color,box-shadow,padding] ${ease} ${
          scrolled
            ? "border-line/80 bg-white/75 pt-0 shadow-[0_18px_40px_-22px_rgba(4,0,76,0.35)] backdrop-blur-lg backdrop-saturate-150"
            : "border-transparent bg-transparent pt-8 shadow-none sm:pt-10"
        }`}
      >
        <div
          className={`flex items-center justify-between gap-3 px-5 transition-[height] sm:px-10 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-12 ${ease} ${
            scrolled ? "h-[4.75rem] lg:h-[5.25rem]" : "h-14"
          }`}
        >
          {/* logo: white wordmark at the top, crossfades to the navy one on the white bar */}
          <Link href="/" aria-label={site.name} className="relative justify-self-start rounded-md">
            <span className={`block transition-opacity ${ease} ${scrolled ? "opacity-0" : "opacity-100"}`}>
              <Logo variant="light" eager className="h-6 w-auto sm:h-7" />
            </span>
            <span
              aria-hidden
              className={`absolute inset-0 transition-opacity ${ease} ${scrolled ? "opacity-100" : "opacity-0"}`}
            >
              <Logo variant="dark" eager className="h-6 w-auto sm:h-7" />
            </span>
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul
              className={`flex items-center gap-1 rounded-full p-1.5 ring-1 transition-[background-color,box-shadow] ${ease} ${
                scrolled ? "bg-surface ring-line" : "bg-white/10 ring-white/15 backdrop-blur-md"
              }`}
            >
              {nav.map((l) => {
                const active = isActive(l.href);
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={active ? "page" : undefined}
                      className={`block ${
                        active
                          ? `rounded-full px-5 py-2 text-[15px] font-medium shadow-sm transition ${ease} ${scrolled ? "bg-brand text-white" : "bg-white text-ink"}`
                          : navItem
                      }`}
                    >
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
              href={`tel:${site.phone.tel}`}
              tabIndex={scrolled ? undefined : -1}
              aria-hidden={!scrolled}
              className={`hidden items-center gap-2.5 overflow-hidden text-sm text-ink transition-all hover:text-secondary xl:inline-flex ${ease} ${
                scrolled ? "max-w-60 opacity-100" : "pointer-events-none max-w-0 translate-x-3 opacity-0"
              }`}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-secondary">
                <PhoneIcon className="h-4 w-4" />
              </span>
              <span className="whitespace-nowrap leading-tight">
                <span className="block text-[11px] text-muted">Call us</span>
                <span className="block font-semibold">{site.phone.display}</span>
              </span>
            </a>

            <Link
              href="/contact"
              className={`group inline-flex items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-4 pr-1.5 text-sm font-semibold transition sm:gap-3 sm:pl-5 sm:text-[15px] ${ease} ${
                "bg-accent text-brand-dark hover:bg-accent-dark"
              }`}
            >
              Contact Us
              <span
                className={`grid h-8 w-8 place-items-center rounded-full transition group-hover:translate-x-0.5 sm:h-9 sm:w-9 ${ease} ${
                  "bg-brand text-white"
                }`}
              >
                <ArrowRightIcon className="h-4 w-4" />
              </span>
            </Link>

            <details ref={menuRef} className="relative lg:hidden">
              <summary
                className={`list-none cursor-pointer rounded-full p-2 transition ${ease} ${
                  scrolled ? "text-ink hover:bg-brand-soft" : "text-white hover:bg-white/10"
                }`}
                aria-label="Open menu"
              >
                <MenuIcon className="h-6 w-6" />
              </summary>
              <nav aria-label="Mobile" className="absolute right-0 z-30 mt-3 w-56 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-line">
                <ul>
                  {[...nav, { label: "Contact Us", href: "/contact" }].map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        onClick={closeMenu}
                        aria-current={isActive(l.href) ? "page" : undefined}
                        className={`block rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-brand-soft ${
                          isActive(l.href) ? "bg-brand-soft text-secondary" : "text-ink"
                        }`}
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </details>
          </div>
        </div>

        {/* reading progress (scrolled only; inset to follow the rounded corners) */}
        <div
          aria-hidden
          className={`absolute inset-x-7 bottom-0 h-0.5 overflow-hidden rounded-full bg-brand/5 transition-opacity ${ease} ${
            scrolled ? "opacity-100" : "opacity-0"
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
