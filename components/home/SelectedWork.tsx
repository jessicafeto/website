"use client";

import { Link } from "@/i18n/navigation";
import { FadeUp } from "./Motion";
import PortfolioCard from "@/components/PortfolioCard";
import FitHeading from "@/components/FitHeading";
import type { HomeContent } from "@/lib/cms/types";

/**
 * The portfolio on the homepage. PORTFOLIO is fitted edge to edge across the
 * width, with one short line under each side. Then the featured projects in a
 * simple two-column grid of PortfolioCards (photo, brand name, what we did),
 * and a button to the full portfolio. Which projects appear, and in what
 * order: Sanity → Homepage → Featured projects.
 */
export default function SelectedWork({ content }: { content: HomeContent["work"] }) {
  const { label, introA, introB, projects, cta } = content;

  return (
    <section id="work" className="border-t border-rule bg-white">
      <div className="wrap py-[clamp(5rem,12vh,7.5rem)]">
        <FitHeading text={label} className="font-serif font-normal leading-[0.85] text-ink" />

        {(introA || introB) && (
          <FadeUp delay={0.1}>
            <div className="mt-[clamp(1.5rem,4vh,2.5rem)] grid gap-4 md:grid-cols-12">
              {introA && <p className="font-sans text-[0.98rem] leading-[1.7] text-grey md:col-span-4">{introA}</p>}
              {introB && (
                <p className="font-sans text-[0.98rem] leading-[1.7] text-grey text-balance md:col-span-5 md:col-start-8">{introB}</p>
              )}
            </div>
          </FadeUp>
        )}

        <div className="mt-[clamp(3rem,8vh,5rem)] grid gap-x-6 gap-y-12 sm:grid-cols-2 md:gap-y-16">
          {projects.map((p, i) => (
            <FadeUp key={p.slug} delay={(i % 2) * 0.1}>
              <PortfolioCard slug={p.slug} name={p.name} services={p.meta} image={p.image} />
            </FadeUp>
          ))}
        </div>

        {cta.label && (
          <FadeUp className="mt-[clamp(3.5rem,8vh,5rem)] flex justify-center">
            <Link
              href={cta.href}
              className="hero-btn hero-btn--pill hero-btn--outline whitespace-nowrap"
              style={{ display: "inline-block" }}
            >
              {cta.label} →
            </Link>
          </FadeUp>
        )}
      </div>
    </section>
  );
}
