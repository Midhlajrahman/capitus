import { getGallery } from "@/lib/cms";
import { GALLERY_MOSAIC_MAX } from "@/lib/content";
import { Gallery } from "./Gallery";

/**
 * "Campus life": loads the Gallery photos from the backend (cached, refreshed on save).
 * `mosaic` on the home and About pages (first six photos), `grid` on the /gallery page (all photos).
 * Hidden while the admin has no active photos.
 */
export async function GallerySection({ variant = "mosaic" }: { variant?: "mosaic" | "grid" }) {
  const photos = await getGallery();
  if (photos.length === 0) return null;
  // the mosaic only needs its six photos (plus the total for "View all N photos")
  return variant === "mosaic" ? (
    <Gallery photos={photos.slice(0, GALLERY_MOSAIC_MAX)} total={photos.length} />
  ) : (
    <Gallery photos={photos} variant="grid" />
  );
}
