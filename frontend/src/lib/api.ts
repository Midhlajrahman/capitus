/**
 * Server-side client for the Django content API (REST, JSON). Never import from a Client Component:
 * API_BASE_URL is a server-only env var.
 *
 * Every call returns `null` on any failure (backend down, timeout, bad JSON) so pages can fall back to
 * built-in content and the site never breaks because the backend is unavailable.
 */
const API_BASE_URL = (process.env.API_BASE_URL ?? "").replace(/\/$/, "");
const TIMEOUT_MS = 4000;

export async function apiGet<T>(path: string): Promise<T | null> {
  if (!API_BASE_URL) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/${path.replace(/^\//, "")}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      console.warn(`[api] GET ${path} -> HTTP ${res.status}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.warn(`[api] GET ${path} failed: ${err instanceof Error ? err.message : String(err)}`);
    return null;
  }
}

export type ApiImage = { url: string; width: number | null; height: number | null } | null;
