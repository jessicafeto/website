"use client";

import { Link } from "@/i18n/navigation";
import { track } from "@/lib/checker/analytics";

/**
 * The two booking prompts from the approved design:
 * A · the band (homepage, services) and B · the line (end of case studies).
 * Both go to /book, tagged with where the visitor came from.
 */
const button = "hero-btn hero-btn--pill hero-btn--oxblood whitespace-nowrap";

export function BookCallBand({ source }: { source: string }) {
  return (
    <section className="border-t border-rule bg-white" aria-labelledby={`book-band-${source}`}>
      <div className="wrap grid items-end gap-8 py-[clamp(4.5rem,11svh,7rem)] md:grid-cols-[1fr_auto] md:gap-16">
        <div>
          <div className="font-ui text-[0.7rem] uppercase tracking-[0.24em] text-grey">Discovery call</div>
          <h2
            id={`book-band-${source}`}
            className="mt-4 max-w-[46rem] font-serif text-[clamp(2.2rem,4.5vw,3.6rem)] font-light leading-[1.02] tracking-[-0.03em] text-ink"
          >
            Let’s talk about your next project.
          </h2>
          <p className="mt-5 max-w-[34rem] font-sans text-[1.02rem] leading-[1.75] text-grey">
            Have an idea, a challenge or a project in mind? Book an introductory conversation with our founder and let’s explore how noova can help.
          </p>
        </div>
        <Link
          href={`/book?from=${source}`}
          onClick={() => track("book_cta_click", { place: `band_${source}` })}
          className={button}
          style={{ display: "inline-block" }}
        >
          Book a discovery call →
        </Link>
      </div>
    </section>
  );
}

export function BookCallLine({ source, lead = "Have a project like this in mind?" }: { source: string; lead?: string }) {
  return (
    <section className="wrap flex flex-wrap items-center justify-between gap-6 border-t border-rule py-12">
      <p className="font-serif text-[clamp(1.4rem,2.6vw,2rem)] font-light tracking-[-0.02em] text-ink">{lead}</p>
      <Link
        href={`/book?from=${source}`}
        onClick={() => track("book_cta_click", { place: `line_${source}` })}
        className={button}
        style={{ display: "inline-block" }}
      >
        Book a discovery call →
      </Link>
    </section>
  );
}
