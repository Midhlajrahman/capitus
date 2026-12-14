"use client";

import { getImageProps } from "next/image";
import { PHOTO_QUALITY } from "@/lib/images";
import { useRef } from "react";
import { preload } from "react-dom";
import type { HeroSlide } from "@/lib/cms";
import { ShieldCheckIcon } from "../icons";
import { useSlider } from "./HeroSlider";

/**
 * The parts of HeroPhoto that change from slide to slide. Timer and progress bars are shared with
 * the older slider (HeroSlider.tsx). With one active banner these render as a plain, static hero.
 */

/** Shown only if a banner has no photo. */
const PHOTO = "/images/hero-study-group.webp";

/** The hero card: swipe left / right anywhere on it, and autoplay waits while a keyboard user is inside. */
export function HeroStage({ className, children }: { className: string; children: React.ReactNode }) {
  const { active, count, go, setHold } = useSlider();
  const start = useRef<{ x: number; y: number } | null>(null);
  return (
    <section
      id="main-content"
      aria-labelledby="hero-title"
      aria-roledescription={count > 1 ? "carousel" : undefined}
      className={className}
      onFocus={(e) => e.target.matches(":focus-visible") && setHold("focus", true)}
      onBlur={() => setHold("focus", false)}
      onTouchStart={(e) => (start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={(e) => {
        if (!start.current || count < 2) return;
        const dx = e.changedTouches[0].clientX - start.current.x;
        const dy = e.changedTouches[0].clientY - start.current.y;
        start.current = null;
        // sideways only, so normal page scrolling never changes the slide
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(active + (dx < 0 ? 1 : -1));
      }}
    >
      {children}
    </section>
  );
}

/** Phones (under the `sm` breakpoint) get the banner's phone photo when it has one. */
const PHONE = "(max-width: 639px)";

/**
 * Photos crossfade; the first is preloaded ahead of everything else (it is the main content), the others load after it.
 * A banner with a phone photo uses <picture>: the browser downloads only the version for its screen.
 * Sizes for the admin: desktop/tablet 2400 × 1350 (16:9), phone 1080 × 1350 (4:5) — see HeroBanner in models.py.
 */
export function HeroPhotos({ slides }: { slides: HeroSlide[] }) {
  const { active } = useSlider();
  return slides.map((s, i) => {
    const first = i === 0;
    const common = {
      alt: "",
      fill: true,
      quality: PHOTO_QUALITY,
      ...(first ? { loading: "eager" as const, fetchPriority: "high" as const } : { loading: "lazy" as const, fetchPriority: "low" as const }),
    };
    // phones and tablets show the photo in the top two thirds of the card, cropped, hence wider than the screen
    const { props: wide } = getImageProps({ ...common, src: s.image ?? PHOTO, sizes: "(min-width: 1024px) 100vw, 180vw" });
    const phone = s.mobileImage ? getImageProps({ ...common, src: s.mobileImage, sizes: "100vw" }).props : null;

    if (first) {
      const hint = (p: typeof wide, media?: string) =>
        preload(p.src, { as: "image", imageSrcSet: p.srcSet, imageSizes: p.sizes, fetchPriority: "high", media });
      if (phone) {
        hint(phone, PHONE);
        hint(wide, "(min-width: 640px)");
      } else hint(wide);
    }

    return (
      <picture key={s.id}>
        {phone && <source media={PHONE} srcSet={phone.srcSet} sizes={phone.sizes} />}
        <img
          {...wide}
          alt=""
          className={`object-cover object-[58%_35%] transition-opacity duration-1000 ease-out lg:object-[50%_20%] ${
            phone ? "max-sm:object-center" : ""
          } ${i === active ? "opacity-100" : "opacity-0"}`}
        />
      </picture>
    );
  });
}

/** Badge, headline and text of every slide, stacked in one grid cell so the buttons never jump. */
export function HeroCopy({ slides }: { slides: HeroSlide[] }) {
  const { active, count } = useSlider();
  return (
    <div className="grid items-end">
      {slides.map((s, i) => {
        const on = i === active;
        const Title = i === 0 ? "h1" : "div"; // one h1 per page: the first slide
        return (
          <div
            key={s.id}
            role={count > 1 ? "group" : undefined}
            aria-roledescription={count > 1 ? "slide" : undefined}
            aria-label={count > 1 ? `${i + 1} of ${count}` : undefined}
            className={`[grid-area:1/1] ${on ? "" : "invisible"}`}
          >
            {s.badge && (
              <p className={`mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-black/35 py-1 pl-1 pr-3.5 text-xs font-medium ring-1 ring-white/25 backdrop-blur-md sm:text-sm ${on ? "animate-fade-up" : ""}`}>
                <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-brand-dark sm:h-7 sm:w-7">
                  <ShieldCheckIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
                {s.badge}
              </p>
            )}
            <Title id={i === 0 ? "hero-title" : undefined} className={on ? "animate-fade-up [animation-delay:120ms]" : ""}>
              <span className="block font-display text-[1.7rem] font-semibold uppercase leading-[1.12] tracking-[0.01em] text-balance [text-shadow:0_2px_16px_rgb(0_0_0/0.5)] sm:text-[2.5rem] lg:max-w-[44rem] lg:text-[clamp(2.25rem,min(3.5vw,6.5vh),3.5rem)]">
                {s.title}
                {s.highlight && <span className="text-accent"> {s.highlight}</span>}
              </span>{" "}
              {/* inside the h1 on purpose: this line carries the words people search for */}
              <span className="mt-3 block max-w-lg font-sans text-[0.95rem] font-medium leading-relaxed text-pretty text-white/90 [font-size-adjust:none] [text-shadow:0_1px_10px_rgb(0_0_0/0.6)] sm:mt-4 sm:text-base">
                {s.description}
              </span>
            </Title>
          </div>
        );
      })}
    </div>
  );
}
