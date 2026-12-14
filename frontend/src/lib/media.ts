import { site } from "./site";

const apiHost = process.env.API_BASE_URL ? new URL(process.env.API_BASE_URL).hostname : null;

/**
 * Path on this site of a file uploaded in the admin ("/media/…", passed on to the backend by next.config.ts), so visitors
 * never see the backend's address. Used for every image and file from the backend. Any other URL is returned unchanged.
 */
export function mediaPath(url: string): string {
  if (!apiHost || !URL.canParse(url)) return url;
  const { hostname, pathname } = new URL(url);
  return hostname === apiHost && pathname.startsWith("/media/") ? pathname : url;
}

/** Full public address of an image, for share previews and structured data (Google and WhatsApp must be able to load it). */
export function publicMediaUrl(url: string): string {
  return new URL(mediaPath(url), site.url).href;
}
