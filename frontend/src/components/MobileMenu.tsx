"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { whatsappHref } from "@/lib/site";
import { useContact } from "./ContactProvider";
import type { CourseMenu } from "./Header";
import { ArrowRightIcon, MenuIcon, PhoneIcon, PlusIcon, WhatsAppIcon } from "./icons";
import { Logo } from "./Logo";

/**
 * Phones / tablets: menu button + offcanvas panel that slides in from the right over a dimmed page.
 * A native modal <dialog>: it keeps keyboard focus inside, closes with Esc, and sits above everything (the header's
 * backdrop blur would otherwise trap a fixed panel inside the bar). The slide is in globals.css (.offcanvas).
 * Closes on the X, on the dimmed page, on choosing a link, and when the screen becomes wide enough for the full menu.
 */
export function MobileMenu({
  links,
  courseMenu,
  pathname,
  isActive,
  buttonClass,
}: {
  links: { label: string; href: string }[];
  courseMenu: CourseMenu;
  pathname: string | null;
  isActive: (href: string) => boolean;
  buttonClass: string;
}) {
  const contact = useContact();
  const panel = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => panel.current?.close();

  const show = () => {
    panel.current?.showModal();
    setOpen(true);
  };

  // while open: the page behind does not scroll, and growing to the desktop layout closes the panel
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onChange = () => desktop.matches && panel.current?.close();
    root.style.overflow = "hidden";
    desktop.addEventListener("change", onChange);
    return () => {
      root.style.overflow = "";
      desktop.removeEventListener("change", onChange);
    };
  }, [open]);

  const row = "flex min-h-12 items-center justify-between rounded-inner px-4 py-3 text-base font-semibold transition hover:bg-brand-soft";

  return (
    <>
      <button type="button" onClick={show} aria-label="Open menu" aria-haspopup="dialog" aria-expanded={open} className={buttonClass}>
        <MenuIcon className="h-6 w-6" />
      </button>

      <dialog
        ref={panel}
        aria-label="Menu"
        data-lenis-prevent
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="offcanvas fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-[min(22rem,86vw)] max-w-none bg-white p-0 text-ink shadow-2xl"
      >
        <div className="flex h-full flex-col">
          <div className="flex shrink-0 items-center justify-between border-b border-line py-4 pl-6 pr-4">
            <Logo variant="dark" className="h-6 w-auto" />
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="grid h-11 w-11 place-items-center rounded-inner bg-surface text-ink transition hover:bg-brand-soft"
            >
              <PlusIcon className="h-5 w-5 rotate-45" />
            </button>
          </div>

          <nav aria-label="Mobile" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4">
            <ul className="space-y-1">
              {links.map((l) => {
                if (l.href !== "/courses")
                  return (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        onClick={close}
                        aria-current={pathname === l.href ? "page" : undefined}
                        className={`${row} ${isActive(l.href) ? "bg-brand-soft text-secondary" : ""}`}
                      >
                        {l.label}
                        <ArrowRightIcon className="h-4 w-4 opacity-40" />
                      </Link>
                    </li>
                  );
                // no all-courses page: "Courses" is a label over the course types
                if (courseMenu.length === 0) return null;
                return (
                  <li key={l.href}>
                    <p className={`px-4 pb-1 pt-3 text-base font-semibold ${isActive(l.href) ? "text-secondary" : ""}`}>{l.label}</p>
                    <ul className="mb-2 ml-4 border-l border-line pl-2">
                      {courseMenu.map((t) => (
                        <li key={t.href}>
                          <Link
                            href={t.href}
                            onClick={close}
                            aria-current={pathname === t.href ? "page" : undefined}
                            className={`flex min-h-11 items-center justify-between rounded-inner px-3 py-2.5 text-[15px] transition hover:bg-brand-soft ${
                              pathname === t.href ? "font-semibold text-secondary" : "text-ink/75"
                            }`}
                          >
                            {t.type}
                            <span className="text-xs text-muted">{t.courses.length}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="shrink-0 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <p className="text-sm text-muted">Need help choosing a course?</p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <a
                href={`tel:${contact.phone.tel}`}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-inner bg-brand px-3 text-sm font-semibold text-white transition hover:bg-secondary"
              >
                <PhoneIcon className="h-4 w-4" /> Call us
              </a>
              <a
                href={whatsappHref(contact)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-inner px-3 text-sm font-semibold ring-1 ring-line transition hover:bg-surface"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#25d366]" /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
