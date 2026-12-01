import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId, studioUrl } from "../env";

/**
 * Read-only client for PUBLISHED content. No token: published content in a
 * public dataset is readable by anyone, so nothing secret is needed here.
 * `useCdn: false` because Next.js caches every response itself and we want a
 * webhook-triggered refresh to see the newest version immediately.
 */
export const client = createClient({
  projectId: projectId || "unconfigured",
  dataset,
  apiVersion,
  useCdn: false,
  perspective: "published",
  stega: { studioUrl },
});
