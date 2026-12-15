/**
 * Server-side client for the Django content API (REST, JSON). Never import from a Client Component:
 * API_BASE_URL is a server-only env var.
 *
 * If the backend fails (down, timeout, bad JSON), what happens depends on where the site runs:
 *  - live site: an error is thrown, so Next.js keeps serving the last good version of the page. Returning "nothing"
 *    here would replace good pages with empty ones or 404s, and Google would drop them. For the same reason a
 *    production build stops if the backend cannot be reached.
 *  - development: `null`, so pages show their built-in content and you can work without the backend.
 * Without API_BASE_URL the answer is always `null` (built-in content only).
 */
const API_BASE_URL = (process.env.API_BASE_URL ?? "").replace(/\/$/, "");
/**
 * Live site: answer within 4 s. `next build`: up to 20 s, and one more try. A build asks for every page at once,
 * often right after the backend was restarted (still starting), and one slow answer must not stop a deploy.
 */
const BUILDING = process.env.NEXT_PHASE === "phase-production-build";
const TIMEOUT_MS = BUILDING ? 20_000 : 4000;
const TRIES = BUILDING ? 2 : 1;

function failed(path: string, reason: string): null {
  const message = `[api] GET ${path} failed: ${reason}`;
  if (process.env.NODE_ENV === "production") throw new Error(message);
  console.warn(message);
  return null;
}

/** `mayBeMissing`: a 404 is a normal answer (an unknown course or article) and gives `null`. */
export async function apiGet<T>(path: string, { mayBeMissing = false } = {}): Promise<T | null> {
  if (!API_BASE_URL) return null;
  let reason = "";
  for (let attempt = 1; attempt <= TRIES; attempt++) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/${path.replace(/^\//, "")}`, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (res.status === 404 && mayBeMissing) return null;
      if (res.ok) return (await res.json()) as T;
      reason = `HTTP ${res.status}`;
      if (res.status < 500) break; // a wrong address or bad request will not fix itself on a retry
    } catch (err) {
      reason = err instanceof Error ? err.message : String(err);
    }
  }
  return failed(path, reason);
}

export type ApiImage = { url: string; width: number | null; height: number | null } | null;
