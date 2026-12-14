/**
 * Compression quality for photos served through next/image (allowed in next.config.ts `images.qualities`).
 * 85 is visibly sharper than Next's default 75 on photos, for files about a quarter larger. Logos keep 75.
 */
export const PHOTO_QUALITY = 85;
