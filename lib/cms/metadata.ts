import type { Metadata } from "next";
import { stegaClean } from "next-sanity";
import type { Seo } from "./types";

/**
 * Turns a page's SEO fields (from Sanity) into Next.js metadata. Anything left
 * empty falls back to `defaults`, and then to the site-wide defaults set in the
 * locale layout.
 */
export function seoMetadata(
  seo: Seo | null | undefined,
  opts: { title?: string; description?: string; canonical?: string; absoluteTitle?: boolean; locale?: string } = {},
): Metadata {
  const title = stegaClean(seo?.title || opts.title || "") || undefined;
  const description = stegaClean(seo?.description || opts.description || "") || undefined;
  const meta: Metadata = {};
  if (title) meta.title = opts.absoluteTitle ? { absolute: title } : title;
  if (description) meta.description = description;
  if (opts.canonical) meta.alternates = { canonical: opts.canonical };
  if (seo?.image || title || description) {
    // Page-level openGraph replaces the layout's, so restate the site-wide bits.
    meta.openGraph = {
      type: "website",
      siteName: "noova",
      ...(opts.locale ? { locale: opts.locale === "sq" ? "sq_AL" : "en_GB" } : {}),
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      // Every page gets a preview image: its own from Sanity, else the site's default.
      images: seo?.image
        ? [{ url: seo.image.src, width: seo.image.w, height: seo.image.h }]
        : [{ url: "/api/og/default", width: 1200, height: 630, alt: "noova — Creative direction, measured." }],
    };
  }
  if (seo?.noIndex) meta.robots = { index: false, follow: true };
  return meta;
}
