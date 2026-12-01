import "server-only";
import { draftMode } from "next/headers";
import type { QueryParams } from "next-sanity";
import { client } from "./client";
import { readToken } from "./token";
import { isSanityConfigured } from "../env";

/** Every Sanity response is cached under this tag; a publish webhook clears it. */
export const SANITY_TAG = "sanity";

/**
 * Fetch content from Sanity.
 *
 * - Normal visitors: published content, cached by Next.js until the publish
 *   webhook (app/api/revalidate) clears the cache — so pages stay static and
 *   fast, and update within seconds of clicking Publish. A one-hour safety
 *   refresh covers a missed webhook.
 * - Draft mode (preview from the Studio): unpublished drafts, never cached,
 *   with click-to-edit overlays.
 *
 * Returns null when Sanity isn't configured or can't be reached, so callers
 * fall back to the content bundled with the site instead of breaking.
 */
export async function sanityFetch<T>(query: string, params: QueryParams = {}): Promise<T | null> {
  if (!isSanityConfigured) return null;

  let isDraft = false;
  try {
    isDraft = (await draftMode()).isEnabled;
  } catch {
    // Called outside a request (e.g. generateStaticParams) — published only.
  }

  try {
    if (isDraft && readToken) {
      return await client.fetch<T>(query, params, {
        token: readToken,
        perspective: "drafts",
        stega: true,
        cache: "no-store",
      });
    }
    return await client.fetch<T>(query, params, {
      next: { tags: [SANITY_TAG], revalidate: 3600 },
    });
  } catch (err) {
    console.error("[sanity] fetch failed, using bundled content:", err);
    return null;
  }
}
