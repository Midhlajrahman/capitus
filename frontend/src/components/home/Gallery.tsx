"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { GALLERY_MOSAIC_MAX as MOSAIC_MAX, type Photo } from "@/lib/content";
import { SectionHead } from "../SectionHead";
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "../icons";
import { ImageSlot } from "../ImageSlot";
import { PHOTO_QUALITY } from "@/lib/images";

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

/**
 * Campus-life photos with a keyboard-friendly lightbox (native <dialog>).
 * `mosaic` (home, About): section heading + the first six photos + "View all" link to /gallery.
 * `grid` (/gallery page): every photo in an even grid, no heading (the page banner has it).
 * Photos come from Django admin (Gallery) via getGallery(); see GallerySection.tsx.
 */
export function Gallery({
  photos,
  variant = "mosaic",
  total = photos.length,
}: {
  photos: Photo[];
  variant?: "mosaic" | "grid";
  /** All photos in the gallery (the mosaic may be given only its first six). */
  total?: number;
}) {
  const mosaic = variant === "mosaic";
  const list = mosaic ? photos.slice(0, MOSAIC_MAX) : photos;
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
    <section
      id="gallery"
      aria-labelledby={mosaic ? "gallery-title" : undefined}
      aria-label={mosaic ? undefined : "Campus life photos"}
      className={mosaic ? "pb-12 sm:pb-16 lg:pb-20" : "pb-12 pt-6 sm:pb-16 sm:pt-8 lg:pb-20"}
    >
      <div className={`mx-auto w-full sm:px-14 lg:px-16 ${mosaic ? "px-4" : "px-3"}`}>
        {mosaic && (
          <SectionHead
            id="gallery-title"
            eyebrow="Campus life"
            title={<>Life at <span className="text-secondary">Capitus</span></>}
            description="A glimpse of our classrooms, mentoring sessions and student life in Calicut."
            action={{ href: "/gallery", label: <>View all {total > MOSAIC_MAX ? `${total} ` : ""}photos</>, shortLabel: "View all" }}
          />
        )}

        <ul
          className={
            mosaic
              ? "mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-4 lg:grid-cols-4"
              : "grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-3"
          }
        >
          {list.map((p, i) => (
            <li
              key={p.id ?? `${p.label}-${i}`}
              data-reveal="photo"
              className={`relative ${
                mosaic
                  ? (tiles[i] ?? "h-40 sm:h-52 lg:h-64")
                  : // phones: every third photo full width, the others as square pairs
                    i % 3 === 0
                    ? "col-span-2 aspect-[16/10] sm:col-span-1 sm:aspect-[4/3]"
                    : "aspect-square sm:aspect-[4/3]"
              }`}
            >
              <button
                type="button"
                onClick={() => show(i)}
                aria-label={`Open photo: ${p.label || p.alt}`}
                className={`group absolute inset-0 overflow-hidden text-left outline-none ring-secondary ring-offset-2 focus-visible:ring-2 rounded-card`}
              >
                <ImageSlot
                  photo={p}
                  preload={!mosaic && i === 0}
                  sizes={
                    mosaic
                      ? i === 0
                        ? "(min-width: 1024px) 50vw, 100vw"
                        : "(min-width: 1024px) 25vw, 50vw"
                      : i % 3 === 0
                        ? "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        : "(min-width: 1024px) 33vw, 50vw"
                  }
                  className="transition duration-700 group-hover:scale-110"
                />
                <span aria-hidden className="absolute inset-0 bg-linear-to-t from-brand-dark/75 via-brand-dark/5 to-transparent opacity-80 transition duration-500 group-hover:opacity-100" />
                {/* number */}
                <span aria-hidden className={`absolute left-4 top-4 ${mosaic ? "" : "hidden sm:block "}rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-md`}>
                  {pad(i + 1)}
                </span>
                {/* expand icon */}
                <span
                  aria-hidden
                  className={`absolute right-4 top-4 ${mosaic ? "grid" : "hidden sm:grid"} h-10 w-10 place-items-center rounded-inner bg-white text-ink shadow-lg transition duration-300 [@media(hover:hover)]:scale-75 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:scale-100 [@media(hover:hover)]:group-hover:opacity-100`}
                >
                  <PlusIcon className="h-4 w-4" />
                </span>
                {/* caption */}
                <span
                  className={`absolute flex items-center justify-between gap-3 text-white ${
                    mosaic ? "inset-x-4 bottom-4" : "inset-x-3 bottom-2.5 sm:inset-x-4 sm:bottom-4"
                  }`}
                >
                  <span className={`font-display font-semibold ${mosaic ? "text-base sm:text-lg" : "text-sm sm:text-lg"}`}>
                    {p.label}
                  </span>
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
                className="grid h-11 w-11 place-items-center rounded-inner bg-white text-ink transition hover:scale-105"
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
                <Image quality={PHOTO_QUALITY}
                  key={current.src}
                  src={current.src}
                  alt={current.alt}
                  width={current.width ?? 1200}
                  height={current.height ?? 800}
                  sizes="(min-width: 1024px) 80vw, 100vw"
                  className="animate-pop h-auto max-h-full w-auto max-w-full rounded-card object-contain shadow-2xl"
                />
              ) : (
                <div className="relative aspect-[3/2] w-full max-w-4xl overflow-hidden rounded-card">
                  <ImageSlot photo={current} sizes="90vw" />
                </div>
              )}
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous photo"
                className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-inner bg-white/15 ring-1 ring-white/25 backdrop-blur transition hover:bg-white hover:text-ink sm:left-8"
              >
                <ChevronLeftIcon className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next photo"
                className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-inner bg-white/15 ring-1 ring-white/25 backdrop-blur transition hover:bg-white hover:text-ink sm:right-8"
              >
                <ChevronRightIcon className="h-5 w-5" />
              </button>
            </div>

            {/* caption + thumbnails */}
            <div className="flex flex-col items-center gap-4 px-4 pb-5 pt-4 sm:pb-7">
              <p className="font-display text-lg font-semibold">{current.label}</p>
              <ul className="flex max-w-full gap-2 overflow-x-auto px-1 py-1">
                {list.map((p, i) => (
                  <li key={p.id ?? `${p.label}-${i}`} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => setOpen(i)}
                      aria-label={`Show photo: ${p.label}`}
                      aria-current={i === open || undefined}
                      className={`relative block h-12 w-16 overflow-hidden rounded-inner transition sm:h-14 sm:w-20 ${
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
