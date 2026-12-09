import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CACHE_TAGS, type CacheTag } from "@/lib/cms";

/**
 * On-demand revalidation webhook, called by the Django backend after content is saved.
 * POST {"tags": ["hero"]} with header X-Revalidate-Secret: <REVALIDATE_SECRET>.
 * Only known cache tags are accepted.
 */
function secretMatches(given: string | null): boolean {
  const expected = process.env.REVALIDATE_SECRET ?? "";
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!secretMatches(request.headers.get("x-revalidate-secret"))) {
    return Response.json({ revalidated: false, message: "Unauthorized" }, { status: 401 });
  }

  let tags: unknown;
  try {
    tags = ((await request.json()) as { tags?: unknown }).tags;
  } catch {
    return Response.json({ revalidated: false, message: "Invalid JSON" }, { status: 400 });
  }
  const valid = Array.isArray(tags) ? tags.filter((t): t is CacheTag => CACHE_TAGS.includes(t)) : [];
  if (valid.length === 0) {
    return Response.json({ revalidated: false, message: "No known tags" }, { status: 400 });
  }

  // expire: 0 → the next request gets fresh content immediately (no stale copy served first).
  for (const tag of valid) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: true, tags: valid });
}
