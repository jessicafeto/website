"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { FadeUp } from "./Motion";
import type { HomeContent } from "@/lib/cms/types";

/**
 * Recent work. The heading runs large and light across the width ("Recent"
 * left, "work" right), with one short line under each side. Then the
 * projects in pairs that mirror each other: narrow + wide, then wide +
 * narrow (an odd one out runs full width). Each project: a rounded label bar
 * (name left, sector and services right), a softly rounded photo, then the
 * number and a round arrow. A "View all work" button closes the section.
 *
 * Photos in a pair share one height, so a portrait suits the narrow slots
 * and a landscape the wide ones. Each tile links to /work/[slug]. Which
 * projects appear, and in what order: Sanity → Homepage → Featured projects.
 */
const SPAN = ["md:col-span-5", "md:col-span-7", "md:col-span-7", "md:col-span-5"];

export default function SelectedWork({ content }: { content: HomeContent["work"] }) {
  const { label, introA, introB, projects, cta } = content;
  const [first, ...rest] = label.split(" ");
  const lastAlone = projects.length % 2 === 1;

  return (
    <section id="work" className="border-t border-rule bg-white">
      <div className="wrap py-[clamp(5rem,12vh,7.5rem)]">
        <FadeUp>
          <h2 className="flex flex-wrap justify-center gap-x-[0.25em] text-center font-serif font-normal leading-[0.85] tracking-[-0.05em] text-ink text-[clamp(4rem,22vw,20rem)]">
            <span>{first}</span>
            {rest.length > 0 && <span>{rest.join(" ")}</span>}
          </h2>
        </FadeUp>

        {(introA || introB) && (
          <FadeUp delay={0.1}>
            <div className="mt-[clamp(1.5rem,4vh,2.5rem)] grid gap-4 md:grid-cols-12">
              {introA && <p className="font-sans text-[0.98rem] leading-[1.7] text-grey md:col-span-4">{introA}</p>}
              {introB && (
                <p className="font-sans text-[0.98rem] leading-[1.7] text-grey md:col-span-4 md:col-start-9">{introB}</p>
              )}
            </div>
          </FadeUp>
        )}

        <div className="mt-[clamp(3rem,8vh,5rem)] grid gap-x-4 gap-y-14 md:grid-cols-12 md:gap-y-16">
          {projects.map((p, i) => {
            const full = lastAlone && i === projects.length - 1;
            const [sector, services] = p.meta.split(" · ");
            return (
              <FadeUp key={p.slug} delay={(i % 2) * 0.1} className={full ? "md:col-span-12" : SPAN[i % 4]}>
                <Link href={`/work/${p.slug}`} className="group block">
                  {/* Label bar */}
                  <div className="flex min-h-[3rem] items-center justify-between gap-4 rounded-[1.6rem] border border-ink/70 px-5 py-2.5 transition-colors duration-300 group-hover:border-oxblood">
                    <h3 className="min-w-0 text-balance font-serif leading-[1.15] text-ink text-[clamp(1.1rem,1.4vw,1.35rem)]">
                      {p.name}
                    </h3>
                    {p.meta && (
                      <p className="hidden shrink-0 text-right font-sans text-[0.62rem] font-bold uppercase leading-[1.35] tracking-[0.12em] text-grey sm:block">
                        {sector}
                        {services && (
                          <>
                            <br />
                            {services}
                          </>
                        )}
                      </p>
                    )}
                  </div>

                  {/* Photo */}
                  <div className="relative mt-3 aspect-[4/3] overflow-hidden rounded-[0.75rem] bg-[#efe9df] md:aspect-auto md:h-[clamp(22rem,38vw,34rem)]">
                    {p.image.src && (
                      <Image
                        src={p.image.src}
                        alt={p.image.alt || `${p.name} — ${label}`}
                        fill
                        sizes={full ? "100vw" : "(max-width:768px) 100vw, 60vw"}
                        className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.2,0.6,0.2,1)] group-hover:scale-[1.04]"
                        style={p.image.pos ? { objectPosition: p.image.pos } : undefined}
                      />
                    )}
                  </div>

                  {/* Number, sector on phones, and the arrow */}
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <div className="flex min-w-0 items-baseline gap-4">
                      <span className="eyebrow text-oxblood">{p.no}</span>
                      {p.meta && <span className="eyebrow truncate text-grey sm:hidden">{sector}</span>}
                    </div>
                    <span
                      aria-hidden
                      className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/70 font-sans text-[1rem] text-ink transition-all duration-300 group-hover:border-oxblood group-hover:bg-oxblood group-hover:text-white"
                    >
                      ↗
                    </span>
                  </div>
                </Link>
              </FadeUp>
            );
          })}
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
