"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Placement } from "@/lib/cms";
import { PHOTO_QUALITY } from "@/lib/images";
import { ScrollRow } from "../ScrollRow";
import { ChevronLeftIcon, ChevronRightIcon, InstagramIcon, PlusIcon } from "../icons";

/** "Role at Company", the company, the role, or "Successfully placed" (posters often name no company). */
const job = (p: Placement) =>
  p.role && p.company ? `${p.role} at ${p.company}` : p.company || p.role || "Successfully placed";

/** One placement: just the poster (it already shows the student's name); the name is in the link's label for screen readers. */
function Card({ p, onOpen, sizes }: { p: Placement; onOpen: () => void; sizes: string }) {
  const cls = "group block w-full text-left outline-none";
  // with an Instagram link the card opens that post; otherwise the poster opens full size here
  const body = (
    <span className="block overflow-hidden rounded-card bg-brand-soft ring-secondary ring-offset-2 group-focus-visible:ring-2">
      <span className="relative block aspect-[4/5] overflow-hidden">
        <Image
          quality={PHOTO_QUALITY}
          src={p.image.src}
          alt=""
          fill
          sizes={sizes}
          draggable={false}
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        <span
          aria-hidden
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white text-ink shadow-lg transition duration-300 [@media(hover:hover)]:scale-75 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:scale-100 [@media(hover:hover)]:group-hover:opacity-100"
        >
          {p.link ? <InstagramIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
        </span>
      </span>
    </span>
  );
  return p.link ? (
    <a
      href={p.link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${p.name}, ${job(p)}: view the post on Instagram (opens in a new tab)`}
      className={cls}
    >
      {body}
    </a>
  ) : (
    <button type="button" onClick={onOpen} aria-label={`View placement poster: ${p.name}, ${job(p)}`} className={cls}>
      {body}
    </button>
  );
}

/**
 * Placed students, from Django admin (Placements). Each card is the placement poster (usually the Instagram post,
 * 4:5), nothing else; tapping it opens the
 * Instagram post when the admin gave its link, otherwise the poster full size in a viewer (native <dialog>, with previous/next buttons and arrow keys).
 *  - `row` (home page): one sideways row that scrolls by itself, with dots (see ScrollRow).
 *  - `grid` (/placements page): every placement in an even grid.
 */
export function Placements({ placements, variant = "row" }: { placements: Placement[]; variant?: "row" | "grid" }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const count = placements.length;

  const show = (i: number) => {
    setOpen(i);
    dialog.current?.showModal();
  };
  const close = useCallback(() => dialog.current?.close(), []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + count) % count)), [count]);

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

  const current = open === null ? null : placements[open];

  return (
    <>
      {variant === "row" ? (
        <ScrollRow label="placements">
          {placements.map((p, i) => (
            <li key={p.id} className="w-[58%] shrink-0 snap-start sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)]">
              <Card p={p} onOpen={() => show(i)} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 58vw" />
            </li>
          ))}
        </ScrollRow>
      ) : (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4">
          {placements.map((p, i) => (
            <li key={p.id}>
              <Card p={p} onOpen={() => show(i)} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" />
            </li>
          ))}
        </ul>
      )}

      {/* poster viewer */}
      <dialog
        ref={dialog}
        data-lenis-prevent
        aria-label="Placement poster"
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-white backdrop:bg-black/85 backdrop:backdrop-blur-md"
      >
        {current && open !== null && (
          <div className="flex h-full flex-col" onClick={(e) => e.target === e.currentTarget && close()}>
            <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-8 sm:py-5">
              <p className="text-sm text-white/70">
                <span className="font-semibold text-white">Placements</span>
                <span className="mx-2 text-white/30">/</span>
                {open + 1} of {count}
              </p>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="grid h-11 w-11 place-items-center rounded-inner bg-white text-ink transition hover:scale-105"
              >
                <PlusIcon className="h-5 w-5 rotate-45" />
              </button>
            </div>

            <div
              className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-24"
              onClick={(e) => e.target === e.currentTarget && close()}
            >
              <Image
                quality={PHOTO_QUALITY}
                key={current.image.src}
                src={current.image.src}
                alt={`Placement poster: ${current.name}, ${job(current)}`}
                width={current.image.width ?? 1080}
                height={current.image.height ?? 1350}
                sizes="(min-width: 640px) 50vw, 100vw"
                className="animate-pop h-auto max-h-full w-auto max-w-full rounded-card object-contain shadow-2xl"
              />
              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous placement"
                    className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-inner bg-white/15 ring-1 ring-white/25 backdrop-blur transition hover:bg-white hover:text-ink sm:left-8"
                  >
                    <ChevronLeftIcon className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next placement"
                    className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-inner bg-white/15 ring-1 ring-white/25 backdrop-blur transition hover:bg-white hover:text-ink sm:right-8"
                  >
                    <ChevronRightIcon className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="px-4 pb-6 pt-4 text-center sm:pb-8">
              <p className="font-display text-lg font-semibold">{current.name}</p>
              <p className="mt-1 text-sm text-white/75">
                {job(current)}
                {current.course && <> · {current.course}</>}
              </p>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
