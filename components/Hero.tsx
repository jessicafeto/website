import { Link } from "@/i18n/navigation";
import type { HomeContent } from "@/lib/cms/types";

/**
 * The cover: white and led by words alone, in the same language as the Work
 * and Events openings. The headline (the page's one h1) across
 * the width, then a hairline with the supporting sentence on the left and the
 * two buttons on the right.
 * Content comes from Sanity → Homepage → Hero.
 */
export default function Hero({ content }: { content: HomeContent["hero"] }) {
  const { eyebrow, intro, lead, primary, secondary } = content;

  return (
    <section className="bg-white" aria-label="noova">
      <div className="wrap pt-[calc(82px+clamp(3rem,10vh,7rem))] pb-[clamp(4rem,11vh,7.5rem)]">
        {eyebrow && <p className="eyebrow mb-6 text-ink">{eyebrow}</p>}
        <h1 className="text-balance font-serif font-light text-ink leading-[0.9] tracking-[-0.035em] text-[clamp(3.5rem,10.5vw,10.5rem)]">
          {intro}
        </h1>

        <div className="mt-[clamp(2.5rem,7vh,4.5rem)] grid gap-8 border-t border-rule pt-6 md:grid-cols-12 md:items-start">
          {lead && (
            <p className="font-sans text-[1.05rem] leading-[1.75] text-grey md:col-span-5">{lead}</p>
          )}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap md:col-span-6 md:col-start-7 md:justify-end">
            <Link href={primary.href} className="hero-btn hero-btn--pill hero-btn--oxblood whitespace-nowrap">
              {primary.label}
            </Link>
            <Link href={secondary.href} className="hero-btn hero-btn--pill hero-btn--outline whitespace-nowrap">
              {secondary.label} →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
