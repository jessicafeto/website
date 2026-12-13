"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { FadeUp, EASE } from "./Motion";
import FitHeading from "@/components/FitHeading";
import type { HomeContent } from "@/lib/cms/types";

type Project = HomeContent["work"]["projects"][number];

/**
 * The portfolio on the homepage. PORTFOLIO is fitted edge to edge across the
 * width, with one short line under each side. Then the featured projects in
 * rows that change rhythm (narrow + wide, one full width, three equal, wide +
 * narrow, and round again), each with a pill label above a large photo that
 * comes into focus as it scrolls in, and a round arrow under it. Then a button
 * to the full portfolio. Which projects appear, and in what order:
 * Sanity → Homepage → Featured projects.
 */

/** Row patterns, in 12-column spans. They repeat if there are more projects. */
const ROWS: number[][] = [[5, 7], [12], [4, 4, 4], [7, 5]];

/** Photo height per row shape, so cards in one row line up. Mobile is always 4:5. */
const HEIGHT: Record<number, string> = {
  2: "md:aspect-auto md:h-[clamp(22rem,40vw,38rem)]",
  1: "md:aspect-auto md:h-[clamp(20rem,36vw,34rem)]",
  3: "md:aspect-[4/5]",
};

const SPAN: Record<number, string> = {
  4: "md:col-span-4",
  5: "md:col-span-5",
  7: "md:col-span-7",
  12: "md:col-span-12",
};

function rows(projects: Project[]) {
  const out: { project: Project; span: number; perRow: number }[][] = [];
  let i = 0;
  let r = 0;
  while (i < projects.length) {
    const pattern = ROWS[r % ROWS.length];
    const take = projects.slice(i, i + pattern.length);
    // A short last row falls back to equal widths.
    const spans = take.length === pattern.length ? pattern : take.map(() => 12 / take.length);
    out.push(take.map((project, k) => ({ project, span: spans[k], perRow: take.length })));
    i += take.length;
    r += 1;
  }
  return out;
}

function WorkCard({ project, span, perRow, index }: { project: Project; span: number; perRow: number; index: number }) {
  const { slug, name, meta, image } = project;
  const sizes = span === 12 ? "100vw" : `(max-width: 768px) 100vw, ${Math.round((span / 12) * 100)}vw`;
  return (
    <FadeUp className={`col-span-12 ${SPAN[span] ?? ""}`} delay={(index % 3) * 0.08}>
      <Link href={`/work/${slug}`} className="group block">
        {/* Fixed height, so photos in one row always start on the same line. */}
        <div className="flex h-[3.75rem] items-center justify-between gap-4 overflow-hidden rounded-full border border-ink/70 px-5 md:px-6">
          <h3 className="line-clamp-2 min-w-0 font-sans text-[clamp(0.9rem,1.1vw,1.05rem)] uppercase leading-[1.15] tracking-[0.02em] text-ink">
            {name}
          </h3>
          {meta && (
            <p className="line-clamp-2 max-w-[48%] shrink-0 text-right font-sans text-[0.62rem] uppercase leading-[1.35] tracking-[0.12em] text-grey">
              {meta}
            </p>
          )}
        </div>

        <div className={`relative mt-3 aspect-[4/5] overflow-hidden bg-[#f2f2f0] ${HEIGHT[perRow] ?? ""}`}>
          {image?.src && (
            <motion.div
              className="absolute inset-0"
              initial={{ filter: "blur(18px)", scale: 1.06 }}
              whileInView={{ filter: "blur(0px)", scale: 1 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ duration: 1.4, ease: EASE }}
            >
              <Image
                src={image.src}
                alt={image.alt || name}
                fill
                sizes={sizes}
                className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.2,0.6,0.2,1)] group-hover:scale-[1.03]"
                style={image.pos ? { objectPosition: image.pos } : undefined}
              />
            </motion.div>
          )}
        </div>

        <div className="mt-3 flex justify-end">
          <span
            aria-hidden
            className="grid size-11 place-items-center rounded-full border border-ink/70 font-sans text-[1rem] text-ink transition-colors duration-300 group-hover:bg-ink group-hover:text-white"
          >
            ↗
          </span>
        </div>
      </Link>
    </FadeUp>
  );
}

export default function SelectedWork({ content }: { content: HomeContent["work"] }) {
  const { label, introA, introB, projects, cta } = content;
  let n = 0;

  return (
    <section id="work" className="border-t border-rule bg-white">
      <div className="wrap py-[clamp(5rem,12svh,7.5rem)]">
        <FitHeading text={label} className="font-serif font-normal leading-[0.85] text-ink" />

        {(introA || introB) && (
          <FadeUp delay={0.1}>
            <div className="mt-[clamp(1.5rem,4svh,2.5rem)] grid gap-4 md:grid-cols-12">
              {introA && <p className="font-sans text-[0.98rem] leading-[1.7] text-grey md:col-span-4">{introA}</p>}
              {introB && (
                <p className="font-sans text-[0.98rem] leading-[1.7] text-grey text-balance md:col-span-5 md:col-start-8">{introB}</p>
              )}
            </div>
          </FadeUp>
        )}

        <div className="mt-[clamp(3rem,8svh,5rem)] flex flex-col gap-y-12 md:gap-y-16">
          {rows(projects).map((row, r) => (
            <div key={r} className="grid grid-cols-12 gap-x-4 gap-y-12 md:gap-x-4">
              {row.map(({ project, span, perRow }) => (
                <WorkCard key={project.slug} project={project} span={span} perRow={perRow} index={n++} />
              ))}
            </div>
          ))}
        </div>

        {cta.label && (
          <FadeUp className="mt-[clamp(3.5rem,8svh,5rem)] flex justify-center">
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
