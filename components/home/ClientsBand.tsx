"use client";

import type { HomeContent } from "@/lib/cms/types";

/**
 * The clients strip under the headline: a pale full-width band where the
 * client names sit in small rounded tiles and drift slowly sideways, fading
 * out at both edges. With reduced motion it stands still and centred.
 * Edit the names in Sanity → Homepage → Clients & banner.
 */
export default function ClientsBand({ content }: { content: HomeContent["clients"] }) {
  if (!content.names.length) return null;
  // Enough copies to run past a wide screen; the track holds two identical
  // halves so the loop is seamless.
  const half = Array.from({ length: Math.max(2, Math.ceil(10 / content.names.length)) }, () => content.names).flat();

  return (
    <section className="clients-band" aria-label={content.label}>
      <ul className="sr-only">
        {content.names.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
      <div className="clients-band__track" aria-hidden>
        {[0, 1].map((copy) => (
          <div key={copy} className="clients-band__set">
            {half.map((n, i) => (
              <span key={`${copy}-${i}`} className="clients-band__chip">
                {n}
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
