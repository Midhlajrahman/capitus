"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { PathnameListener } from "./PathnameListener";

/** Fired on window (and flagged as <html data-loaded>) once the loader has gone. */
export const APP_LOADED_EVENT = "app:loaded";

const EXIT_MS = 800; // curtain lift (same as the transition on the panel)
const ROUTE_MIN_MS = 550; // page change: just long enough not to flicker
const ROUTE_MAX_MS = 5000; // page change: never hold longer than this
// capitus-logo.png at the size shown here (3x screens), 13 KB instead of 75 KB
const LOGO = { src: "/brand/capitus-logo-loader.webp", width: 528, height: 92 }; // the mark is its left 20%

/** Run `cb` once the loading screen has finished (immediately if it already has). */
export function onAppLoaded(cb: () => void): () => void {
  if (document.documentElement.dataset.loaded) {
    cb();
    return () => {};
  }
  window.addEventListener(APP_LOADED_EVENT, cb, { once: true });
  return () => window.removeEventListener(APP_LOADED_EVENT, cb);
}

/**
 * Branded page-change screen: plain white with the logo and a thin violet line that fills.
 *
 * Not shown on a full page load (opening the site, a refresh, a visitor from Google): there the page itself appears
 * at once, which is what visitors and Google's speed measurements see first. The root layout renders
 * <html data-loaded>, so entrance animations start straight away.
 *
 * Page changes: clicking an internal link to another page fades the loader in, and it leaves once the new route has
 * rendered (at least ROUTE_MIN_MS, at most ROUTE_MAX_MS). While it is up, <html data-loaded> is removed so entrance /
 * reveal animations on the new page wait for it, then play as it lifts away.
 */
export function PageLoader() {
  const [phase, setPhase] = useState<"show" | "hide" | "gone">("gone");
  const navStart = useRef<number | null>(null);
  const routeTimers = useRef<number[]>([]);

  const reveal = () => {
    navStart.current = null;
    routeTimers.current.forEach(clearTimeout);
    routeTimers.current = [];
    setPhase("hide");
    document.documentElement.dataset.loaded = "true";
    window.dispatchEvent(new Event(APP_LOADED_EVENT));
    routeTimers.current.push(window.setTimeout(() => setPhase((p) => (p === "hide" ? "gone" : p)), EXIT_MS));
  };

  // start: internal link to a different page (left click, no modifier keys, same tab)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      routeTimers.current.forEach(clearTimeout);
      routeTimers.current = [];
      navStart.current = performance.now();
      delete document.documentElement.dataset.loaded;
      setPhase("show");
      routeTimers.current.push(window.setTimeout(reveal, ROUTE_MAX_MS)); // safety net
    };
    // capture phase: runs before next/link's own handler (which calls preventDefault)
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // finish: the new route has rendered (called by <PathnameListener> when the path changes)
  const onPathChange = () => {
    if (navStart.current === null) return;
    const wait = Math.max(0, ROUTE_MIN_MS - (performance.now() - navStart.current));
    routeTimers.current.push(window.setTimeout(reveal, wait));
  };

  const listener = <PathnameListener onChange={onPathChange} />;
  if (phase === "gone") return listener;

  return (
    <>
      {listener}
      <div
        role="status"
        aria-label={`Loading ${site.name}`}
        data-page-loader
        className={`fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-white transition-[translate,opacity] duration-[800ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
          phase === "hide" ? "pointer-events-none -translate-y-full motion-reduce:translate-y-0 motion-reduce:opacity-0" : ""
        } ${phase === "show" ? "animate-loader-fade-in" : ""}`}
      >
        <div className="relative w-36 sm:w-44">
          <Image {...LOGO} alt="" unoptimized loading="eager" className="h-auto w-full" />
          <div aria-hidden className="mt-5 h-0.5 overflow-hidden bg-line">
            <div
              className={`h-full origin-left bg-secondary ${phase === "hide" ? "" : "animate-loader-progress"}`}
              style={{ animationDuration: "0.7s" }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
