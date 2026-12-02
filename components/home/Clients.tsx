"use client";

import type { HomeContent } from "@/lib/cms/types";

/**
 * The clients: their names as quiet grey wordmarks (each darkens on hover),
 * gliding slowly from right to left in an endless loop and fading out at both
 * edges. No visible label; screen readers get the label and a plain list.
 * With reduced motion the names stand still, centred.
 * Edit the names in Sanity → Homepage → Clients & banner.
 */
export default function Clients({ content }: { content: HomeContent["clients"] }) {
  if (!content.names.length) return null;
  // Enough copies to run past a wide screen; the track holds two identical
  // halves so the loop is seamless.
  const half = Array.from({ length: Math.max(2, Math.ceil(12 / content.names.length)) }, () => content.names).flat();

  return (
    <section className="clients-marquee border-t border-rule bg-white" aria-label={content.label}>
      <ul className="sr-only">
        {content.names.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
      <div className="clients-marquee__track" aria-hidden>
        {[0, 1].map((copy) => (
          <div key={copy} className="clients-marquee__set">
            {half.map((n, i) => (
              <span
                key={`${copy}-${i}`}
                className="font-sans text-[1.05rem] leading-none text-light transition-colors duration-500 hover:text-ink"
              >
                {n}
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
