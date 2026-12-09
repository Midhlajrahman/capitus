"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { photos } from "@/lib/content";
import { Eyebrow } from "../Eyebrow";
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "../icons";
import { ImageSlot } from "../ImageSlot";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Bento mosaic (desktop, 4 columns):
 *   [ big  big ][ s1 ][ tall ]
 *   [ big  big ][ s2 ][ tall ]
 *   [ wide  wide ][ wide  wide ]
 * Phone/tablet: 2 columns, big tile full width.
 */
const tiles = [
  "col-span-2 h-60 sm:h-72 lg:row-span-2 lg:h-auto",
  "h-40 sm:h-52 lg:h-64",
  "row-span-2 h-auto lg:col-start-4 lg:row-start-1 lg:h-auto",
  "h-40 sm:h-52 lg:col-start-3 lg:row-start-2 lg:h-64",
  "h-40 sm:h-52 lg:col-span-2 lg:h-64",
  "h-40 sm:h-52 lg:col-span-2 lg:h-64",
];

/** Campus-life photo mosaic with a keyboard-friendly lightbox (native <dialog>). */
export function Gallery() {
  const list = photos.gallery;
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  const show = (i: number) => {
    setOpen(i);
    dialog.current?.showModal();
  };
  const close = useCallback(() => dialog.current?.close(), []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + list.length) % list.length)), [list.length]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onClose = () => setOpen(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    el.addEventListener("close", onClose);
    el.addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("close", onClose);
      el.removeEventListener("keydown", onKey);
    };
  }, [step]);

  // lock page scrolling behind the open viewer
  const isOpen = open !== null;
  useEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
    };
  }, [isOpen]);

  const current = open === null ? null : list[open];

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="pb-12 sm:pb-16 lg:pb-20">
      <div className="mx-auto w-full px-8 sm:px-14 lg:px-16">
        {/* header */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>Campus life</Eyebrow>
            <h2 id="gallery-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
              Life at <span className="text-secondary">Capitus</span>
            </h2>
          </div>
          <p className="text-muted lg:col-span-5">
            A glimpse of our classrooms, mentoring sessions and student life in Calicut.
          </p>
        </div>

        {/* mosaic */}
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-4 lg:grid-cols-4">
          {list.map((p, i) => (
            <li key={p.label} className={`relative ${tiles[i] ?? "h-40 sm:h-52 lg:h-64"}`}>
              <button
                type="button"
                onClick={() => show(i)}
                aria-label={`Open photo: ${p.label}`}
                className="group absolute inset-0 overflow-hidden rounded-[1.5rem] text-left outline-none ring-secondary ring-offset-2 focus-visible:ring-2"
              >
                <ImageSlot
                  photo={p}
                  sizes={i === 0 ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                  className="transition duration-700 group-hover:scale-110"
                />
                <span aria-hidden className="absolute inset-0 bg-linear-to-t from-brand-dark/75 via-brand-dark/5 to-transparent opacity-80 transition duration-500 group-hover:opacity-100" />
                {/* number */}
                <span aria-hidden className="absolute left-4 top-4 rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-md">
                  {pad(i + 1)}
                </span>
                {/* expand icon */}
                <span
                  aria-hidden
                  className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-lg transition duration-300 [@media(hover:hover)]:scale-75 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:scale-100 [@media(hover:hover)]:group-hover:opacity-100"
                >
                  <PlusIcon className="h-4 w-4" />
                </span>
                {/* caption */}
                <span className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 text-white">
                  <span className="font-display text-base font-semibold sm:text-lg">{p.label}</span>
                  <span aria-hidden className="h-px flex-1 origin-left scale-x-0 bg-white/50 transition duration-500 group-hover:scale-x-100" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* lightbox */}
      <dialog
        ref={dialog}
        data-lenis-prevent
        aria-label="Photo viewer"
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-white backdrop:bg-black/85 backdrop:backdrop-blur-md"
      >
        {current && open !== null && (
          <div className="flex h-full flex-col" onClick={(e) => e.target === e.currentTarget && close()}>
            {/* top bar */}
            <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-8 sm:py-5">
              <p className="text-sm text-white/70">
                <span className="font-semibold text-white">Campus life</span>
                <span className="mx-2 text-white/30">/</span>
                {pad(open + 1)} of {pad(list.length)}
              </p>
              <button
                type="button"
                onClick={close}
                aria-label="Close photo viewer"
                className="grid h-11 w-11 place-items-center rounded-full bg-white text-ink transition hover:scale-105"
              >
                <PlusIcon className="h-5 w-5 rotate-45" />
              </button>
            </div>

            {/* photo + side arrows */}
            <div
              className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-24"
              onClick={(e) => e.target === e.currentTarget && close()}
            >
              {current.src ? (
                <Image
                  key={current.src}
                  src={current.src}
                  alt={current.alt}
                  width={1200}
                  height={800}
                  sizes="(min-width: 1024px) 80vw, 100vw"
                  className="animate-pop h-auto max-h-full w-auto max-w-full rounded-2xl object-contain shadow-2xl"
                />
              ) : (
                <div className="relative aspect-[3/2] w-full max-w-4xl overflow-hidden rounded-2xl">
                  <ImageSlot photo={current} sizes="90vw" />
                </div>
              )}
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous photo"
                className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur transition hover:bg-white hover:text-ink sm:left-8"
              >
                <ChevronLeftIcon className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next photo"
                className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur transition hover:bg-white hover:text-ink sm:right-8"
              >
                <ChevronRightIcon className="h-5 w-5" />
              </button>
            </div>

            {/* caption + thumbnails */}
            <div className="flex flex-col items-center gap-4 px-4 pb-5 pt-4 sm:pb-7">
              <p className="font-display text-lg font-semibold">{current.label}</p>
              <ul className="flex max-w-full gap-2 overflow-x-auto px-1 py-1">
                {list.map((p, i) => (
                  <li key={p.label} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => setOpen(i)}
                      aria-label={`Show photo: ${p.label}`}
                      aria-current={i === open || undefined}
                      className={`relative block h-12 w-16 overflow-hidden rounded-lg transition sm:h-14 sm:w-20 ${
                        i === open ? "opacity-100 ring-2 ring-white" : "opacity-45 hover:opacity-80"
                      }`}
                    >
                      <ImageSlot photo={p} sizes="5rem" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
