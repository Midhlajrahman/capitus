"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { PathnameListener } from "./PathnameListener";

/** Fired on window (and flagged as <html data-loaded>) once the loader has gone. */
export const APP_LOADED_EVENT = "app:loaded";

const MIN_VISIBLE_MS = 1600; // mark pop + wordmark wipe complete, then a beat of the full logo
const MAX_WAIT_MS = 3000; // never hold the page longer than this
const FADE_MS = 600;
const ROUTE_MIN_MS = 1000; // page change: let the logo animation play
const ROUTE_MAX_MS = 5000; // page change: never hold longer than this
const WORDMARK = { width: 1115, height: 222 }; // public/brand/capitus-wordmark.png (logo text without the mark)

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
 * Branded loading screen shown on a full page load: plain white background with only the logo —
 * the mark pops in, the wordmark wipes in beside it, then the logo gently breathes. Server-rendered so it covers the
 * very first paint; removed after the page has loaded. Without JS a <noscript> rule hides it.
 *
 * Page changes: clicking an internal link to another page fades the same loader in (quickly), and it
 * leaves once the new route has rendered (at least ROUTE_MIN_MS, at most ROUTE_MAX_MS). While it is up,
 * <html data-loaded> is removed so entrance / reveal animations on the new page wait for it, exactly as on
 * a first load.
 */
export function PageLoader() {
  const [phase, setPhase] = useState<"show" | "hide" | "gone">("show");
  const [routeMode, setRouteMode] = useState(false); // true while shown for a page change (fades in)
  const navStart = useRef<number | null>(null);
  const routeTimers = useRef<number[]>([]);

  const reveal = () => {
    navStart.current = null;
    routeTimers.current.forEach(clearTimeout);
    routeTimers.current = [];
    setPhase("hide");
    document.documentElement.dataset.loaded = "true";
    window.dispatchEvent(new Event(APP_LOADED_EVENT));
    routeTimers.current.push(window.setTimeout(() => setPhase("gone"), FADE_MS));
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
      setRouteMode(true);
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

  useEffect(() => {
    let done = false;
    const timers: number[] = [];
    const finish = () => {
      if (done) return;
      done = true;
      setPhase("hide");
      document.documentElement.dataset.loaded = "true";
      window.dispatchEvent(new Event(APP_LOADED_EVENT));
      timers.push(window.setTimeout(() => setPhase("gone"), FADE_MS));
    };

    // performance.now() = ms since navigation started, so both limits count from the first request.
    const afterMin = () => timers.push(window.setTimeout(finish, Math.max(0, MIN_VISIBLE_MS - performance.now())));
    if (document.readyState === "complete") afterMin();
    else window.addEventListener("load", afterMin, { once: true });
    timers.push(window.setTimeout(finish, Math.max(0, MAX_WAIT_MS - performance.now())));

    return () => {
      window.removeEventListener("load", afterMin);
      timers.forEach(clearTimeout);
    };
  }, []);

  const listener = <PathnameListener onChange={onPathChange} />;
  if (phase === "gone") return listener;

  return (
    <>
      {listener}
      <div
        role="status"
        aria-label={`Loading ${site.name}`}
        data-page-loader
        className={`fixed inset-0 z-[100] grid place-items-center bg-white transition-[opacity,visibility] duration-[600ms] ease-out ${
          phase === "hide" ? "invisible opacity-0" : "opacity-100"
        } ${routeMode && phase === "show" ? "animate-loader-fade-in" : ""}`}
      >
        {/* logo only: the mark pops in, the wordmark wipes in beside it, then the whole logo breathes */}
        <div className={`transition-transform duration-[600ms] ${phase === "hide" ? "scale-105" : ""}`}>
          <div className="flex animate-loader-breathe items-center gap-3 [animation-delay:900ms]">
            <Image
              src="/brand/capitus-mark.png"
              alt=""
              width={272}
              height={272}
              unoptimized
              preload
              className="h-12 w-12 animate-loader-pop object-contain sm:h-14 sm:w-14"
            />
            <Image
              src="/brand/capitus-wordmark.png"
              alt=""
              width={WORDMARK.width}
              height={WORDMARK.height}
              unoptimized
              preload
              className="h-8 w-auto animate-loader-wipe [animation-delay:250ms] sm:h-9"
            />
          </div>
        </div>
      </div>
    </>
  );
}
