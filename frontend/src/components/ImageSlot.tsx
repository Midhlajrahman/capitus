import Image from "next/image";
import type { Photo } from "@/lib/content";
import { CameraIcon } from "./icons";
import { PHOTO_QUALITY } from "@/lib/images";

/**
 * Renders a real photo when `photo.src` is set, otherwise a clearly-labelled branded placeholder.
 * Always fills its (relatively positioned, sized) parent — no layout shift.
 */
export function ImageSlot({
  photo,
  sizes,
  className = "",
  preload = false,
}: {
  photo: Photo;
  sizes: string;
  className?: string;
  /** For the main photo at the top of a page: load it first instead of lazily. */
  preload?: boolean;
}) {
  if (photo.src) {
    return <Image quality={PHOTO_QUALITY} src={photo.src} alt={photo.alt} fill sizes={sizes} preload={preload} fetchPriority={preload ? "high" : undefined} className={`object-cover ${className}`} />;
  }
  return (
    <div
      role="img"
      aria-label={`${photo.label} photo coming soon`}
      className={`absolute inset-0 overflow-hidden bg-linear-to-br from-secondary via-brand to-brand-dark ${className}`}
    >
      <div className="bg-grid-light absolute inset-0 opacity-70" />
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/20 blur-2xl" />
      <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full sm:left-4 sm:top-4 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/80 backdrop-blur">
        <CameraIcon className="h-3.5 w-3.5" />
        {photo.label}
      </div>
    </div>
  );
}
