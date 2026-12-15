"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { preconnect } from "react-dom";
import type { Reel } from "@/lib/cms";
import { useContact } from "../ContactProvider";
import { SectionHead } from "../SectionHead";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, InstagramIcon, PlayIcon, PlusIcon } from "../icons";
import { PHOTO_QUALITY } from "@/lib/images";

const CARD =
  "group relative block aspect-[9/16] w-full overflow-hidden rounded-card bg-brand-dark text-left outline-none ring-secondary ring-offset-2 focus-visible:ring-2";

/** Cover, gradient, play button and caption of one reel card. */
function ReelCard({ r }: { r: Reel }) {
  return (
    <>
      {r.cover && (
        <Image quality={PHOTO_QUALITY}
          src={r.cover.src}
          alt=""
          fill
          sizes={CARD_SIZES}
          draggable={false}
          className="object-cover transition duration-700 group-hover:scale-105"
        />
      )}
      <span aria-hidden className="absolute inset-0 bg-linear-to-t from-brand-dark/85 via-brand-dark/10 to-brand-dark/20" />
      <span
        aria-hidden
        className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-brand-dark shadow-[0_10px_30px_-8px_rgba(0,0,0,0.55)] transition duration-300 group-hover:scale-110 group-hover:bg-accent group-focus-visible:bg-accent"
      >
        {r.playsHere ? <PlayIcon className="h-6 w-6" /> : <InstagramIcon className="h-6 w-6" />}
      </span>
      {r.caption && (
        <span className="absolute inset-x-3 bottom-3 line-clamp-2 text-sm font-semibold leading-snug text-white">{r.caption}</span>
      )}
      {!r.playsHere && (
        <span className="absolute left-3 top-3 rounded-full bg-brand-dark/70 px-2.5 py-1 text-[11px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-md">
          Opens Instagram
        </span>
      )}
    </>
  );
}

const CARD_SIZES = "(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 62vw";

/**
 * "Reels" from the Capitus Instagram account: a row of tall cover cards that scrolls by itself (one card every few
 * seconds, paused while the visitor uses it or a reel is open), with arrows on computers,
 * swiping on touch screens and dragging with a mouse. Tapping a card plays the reel in a popup (native <dialog>) with
 * Instagram's own player.
 *
 * Instagram's player is a whole web page and takes a few seconds to arrive, so:
 *  - the connection to Instagram is opened once the section is near the screen;
 *  - pointing at (or touching) a card starts loading its player in the background, so it is usually ready by the click;
 *  - the popup opens at once with a spinner; the player fades in once it has drawn itself,
 *    so its blank white page and half-loaded images are never seen. "Drawn" = Instagram's MOUNTED message (about 2 s);
 *    the iframe's own load event waits for every script and picture inside it (15 s or more), so it is only a fallback.
 * Reels come from Django admin (Instagram reels): link + cover; see ReelsSection.tsx.
 */
export function Reels({ reels }: { reels: Reel[] }) {
  // the profile link from Site settings; its name is the "Follow" label
  const instagram = useContact().social.find((s) => s.name === "Instagram")?.url;
  const handle = instagram?.match(/instagram\.com\/([\w.]+)/)?.[1];
  const section = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Reel | null>(null);
  /** The reel whose player is loading or loaded: the open one, or the card being pointed at. */
  const [player, setPlayer] = useState<Reel | null>(null);
  /** Shortcode of the player that has finished loading. */
  const [ready, setReady] = useState<string | null>(null);
  const playerCode = useRef<string | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    playerCode.current = player?.shortcode ?? null;
  }, [player]);

  /** Show the player of `code` (if it is still the current one), after a short pause for its pictures to paint. */
  const markReady = useCallback((code: string, after: number) => {
    setTimeout(() => playerCode.current === code && setReady(code), after);
  }, []);

  // Instagram's player reports MOUNTED to this page once it has drawn itself
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== "https://www.instagram.com" || e.source !== frame.current?.contentWindow) return;
      let type = "";
      try {
        type = (typeof e.data === "string" ? JSON.parse(e.data) : e.data)?.type ?? "";
      } catch {
        return;
      }
      if (type === "MOUNTED" && playerCode.current) markReady(playerCode.current, 700);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [markReady]);

  // never leave the spinner up for long: show the player anyway 6 s after the popup opens
  useEffect(() => {
    if (open) markReady(open.shortcode, 6000);
  }, [open, markReady]);

  const warm = (r: Reel) => {
    if (!open) setPlayer((p) => (p?.shortcode === r.shortcode ? p : r));
  };
  const show = (r: Reel) => {
    setPlayer(r);
    setOpen(r);
    dialog.current?.showModal();
  };
  const close = useCallback(() => dialog.current?.close(), []);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onClose = () => {
      // removes the player, so the reel stops
      setOpen(null);
      setPlayer(null);
      setReady(null);
    };
    el.addEventListener("close", onClose);
    return () => el.removeEventListener("close", onClose);
  }, []);

  // open the connection to Instagram once the section is near the screen (saves a second or so on the first click)
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        preconnect("https://www.instagram.com");
        preconnect("https://static.cdninstagram.com");
        preconnect("https://scontent.cdninstagram.com");
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // ---- the row: arrows, auto-scroll, mouse drag (touch swiping is the browser's own)
  const row = useRef<HTMLUListElement>(null);
  const holds = useRef(new Set<string>()); // reasons auto-scroll is paused: hover, touch, focus, player, offscreen
  const hold = (key: string, on: boolean) => (on ? holds.current.add(key) : holds.current.delete(key));
  const lastManual = useRef(0);

  /** Scroll one card left (-1) or right (1); past either end it goes round to the other. */
  const step = useCallback((dir: 1 | -1) => {
    const el = row.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    const card = first.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
    const max = el.scrollWidth - el.clientWidth - 2;
    if (dir > 0 && el.scrollLeft >= max) el.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir < 0 && el.scrollLeft <= 2) el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    else el.scrollBy({ left: dir * card, behavior: "smooth" });
  }, []);
  const arrow = (dir: 1 | -1) => {
    lastManual.current = Date.now(); // give the visitor time before auto-scroll moves on again
    step(dir);
  };

  // auto-scroll: one card every few seconds while the row is on screen and nobody is using it
  useEffect(() => {
    const el = row.current;
    // Not switched off for "reduce motion": Windows reports that whenever its Animation effects are off (common), which
    // would silently stop it for most PC visitors; it is slow and stops whenever the row is pointed at, touched or focused.
    if (!el) return;
    const io = new IntersectionObserver(([e]) => hold("offscreen", !e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    hold("offscreen", true);
    const timer = window.setInterval(() => {
      if (holds.current.size === 0 && Date.now() - lastManual.current > 6000) step(1);
    }, 3500);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, [step]);
  useEffect(() => {
    hold("player", open !== null);
  }, [open]);

  // mouse: drag the row sideways (touch screens swipe natively); a drag never opens a reel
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
      e.currentTarget.dataset.dragging = "true"; // turns snapping off while dragging (see className)
    }
    if (d.moved) e.currentTarget.scrollLeft = d.left - dx;
  };
  const endDrag = (e: React.PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    lastManual.current = Date.now();
    delete e.currentTarget.dataset.dragging;
    // swallow the click that ends the drag
    const stop = (ev: MouseEvent) => {
      ev.stopPropagation();
      ev.preventDefault();
    };
    window.addEventListener("click", stop, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", stop, { capture: true }), 0);
  };

  // lock page scrolling behind the open player
  const isOpen = open !== null;
  useEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <section ref={section} id="reels" aria-labelledby="reels-title" className="pb-12 sm:pb-16 lg:pb-20">
      <div className="mx-auto w-full px-4 sm:px-14 lg:px-16">
        <SectionHead
          id="reels-title"
          eyebrow="On Instagram"
          title={
            <>
              Capitus in <span className="text-secondary">reels</span>
            </>
          }
          description="Classes, events and student moments from our Instagram. Tap a reel to watch it here."
          action={instagram ? { href: instagram, label: handle ? `Follow @${handle}` : "Follow us", shortLabel: "Follow" } : undefined}
        />

        <div
          className="relative mt-10 sm:mt-12"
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
          data-lenis-prevent-horizontal
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className="-mx-4 flex cursor-grab snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 select-none [scrollbar-width:none] data-[dragging]:cursor-grabbing data-[dragging]:snap-none sm:mx-0 sm:gap-4 sm:px-0 sm:scroll-px-0 [&::-webkit-scrollbar]:hidden"
        >
          {reels.map((r) => (
            <li key={r.id} className="w-[62%] shrink-0 snap-start sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-4rem)/5)]">
              {r.playsHere ? (
                <button
                  type="button"
                  onClick={() => show(r)}
                  onPointerEnter={() => warm(r)}
                  onTouchStart={() => warm(r)}
                  onFocus={() => warm(r)}
                  aria-label={`Play reel${r.caption ? `: ${r.caption}` : ""}`}
                  className={CARD}
                >
                  <ReelCard r={r} />
                </button>
              ) : (
                // licensed music: Instagram will not play it here, so go straight to Instagram
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Watch reel on Instagram${r.caption ? `: ${r.caption}` : ""} (opens in a new tab)`}
                  className={CARD}
                >
                  <ReelCard r={r} />
                </a>
              )}
            </li>
          ))}
        </ul>

        {/* arrows, over the row's edges (computers; phones swipe) */}
        {reels.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => arrow(-1)}
              aria-label="Previous reels"
              className="absolute left-0 top-1/2 z-10 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-brand-dark shadow-[0_10px_30px_-10px_rgba(4,0,76,0.5)] ring-1 ring-line transition hover:bg-accent sm:grid"
            >
              <ChevronLeftIcon className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => arrow(1)}
              aria-label="Next reels"
              className="absolute right-0 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 translate-x-1/2 place-items-center rounded-full bg-white text-brand-dark shadow-[0_10px_30px_-10px_rgba(4,0,76,0.5)] ring-1 ring-line transition hover:bg-accent sm:grid"
            >
              <ChevronRightIcon className="h-5 w-5" />
            </button>
          </>
        )}
        </div>
      </div>

      {/* player */}
      <dialog
        ref={dialog}
        data-lenis-prevent
        aria-label="Instagram reel"
        className="m-auto max-h-none max-w-none bg-transparent p-0 text-white backdrop:bg-black/85 backdrop:backdrop-blur-md"
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        {player && (
          <div className={`flex flex-col items-center gap-3 p-3 ${open ? "" : "hidden"}`}>
            <div className="flex w-full items-center justify-between gap-4">
              <a
                href={player.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white"
              >
                <InstagramIcon className="h-4 w-4" /> Open on Instagram
                <ArrowRightIcon className="h-3.5 w-3.5 -rotate-45" />
              </a>
              <button
                type="button"
                onClick={close}
                aria-label="Close reel"
                className="grid h-11 w-11 place-items-center rounded-inner bg-white text-ink transition hover:scale-105"
              >
                <PlusIcon className="h-5 w-5 rotate-45" />
              </button>
            </div>
            <div className="relative h-[min(80dvh,46rem)] w-[min(92vw,26rem)] overflow-hidden rounded-card">
              {/* only a spinner until the player has loaded */}
              <div
                role="status"
                className={`absolute inset-0 grid place-items-center transition-opacity duration-300 ${
                  ready === player.shortcode ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
              >
                <span aria-hidden className="h-10 w-10 animate-spin rounded-full border-[3px] border-white/20 border-t-accent" />
                <span className="sr-only">{ready === player.shortcode ? "" : "Loading reel"}</span>
              </div>
              <iframe
                key={player.shortcode}
                ref={frame}
                src={`https://www.instagram.com/reel/${player.shortcode}/embed/`}
                title={player.caption ? `Instagram reel: ${player.caption}` : "Instagram reel"}
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write"
                onLoad={() => markReady(player.shortcode, 300)}
                className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
                  ready === player.shortcode ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              />
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
