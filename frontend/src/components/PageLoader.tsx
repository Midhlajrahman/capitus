"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";

/** Fired on window (and flagged as <html data-loaded>) once the loader has gone. */
export const APP_LOADED_EVENT = "app:loaded";

const MIN_VISIBLE_MS = 1600; // mark pop + wordmark wipe complete, then a beat of the full logo
const MAX_WAIT_MS = 3000; // never hold the page longer than this
const FADE_MS = 600;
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
 */
export function PageLoader() {
  const [phase, setPhase] = useState<"show" | "hide" | "gone">("show");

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

  if (phase === "gone") return null;

  return (
    <div
      role="status"
      aria-label={`Loading ${site.name}`}
      data-page-loader
      className={`fixed inset-0 z-[100] grid place-items-center bg-white transition-[opacity,visibility] duration-[600ms] ease-out ${
        phase === "hide" ? "invisible opacity-0" : "opacity-100"
      }`}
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
  );
}
