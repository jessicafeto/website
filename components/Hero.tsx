"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { HomeContent, ProjectKind } from "@/lib/cms/types";

const KIND_KEY: Record<ProjectKind, "kindClient" | "kindConcept" | "kindResearch"> = {
  client: "kindClient",
  concept: "kindConcept",
  research: "kindResearch",
};

/**
 * The cover: white, led by words, with one real project beside them.
 * Left: a small line, the headline (the page's one h1), one supporting
 * sentence and two buttons. Right: the featured project's cover under the same
 * hairline label bar the Work page uses, linking to its case study.
 * Content comes from Sanity → Homepage → Hero.
 */
export default function Hero({ content }: { content: HomeContent["hero"] }) {
  const t = useTranslations("workIndex");
  const { eyebrow, intro, lead, primary, secondary, project } = content;

  return (
    <section className="bg-white" aria-label="noova">
      <div className="wrap grid gap-y-12 gap-x-[clamp(1rem,2vw,1.75rem)] pt-[calc(82px+clamp(2.5rem,7vh,5rem))] pb-[clamp(4rem,10vh,7rem)] md:grid-cols-12 md:items-end">
        <div className={project ? "md:col-span-7" : "md:col-span-10"}>
          {eyebrow && <p className="eyebrow text-ink">{eyebrow}</p>}
          <h1 className="mt-6 max-w-[14ch] font-serif text-ink leading-[0.95] tracking-[-0.02em] text-[clamp(3rem,7.2vw,7rem)]">
            {intro}
          </h1>
          <div className="mt-[clamp(2rem,5vh,3rem)] max-w-[34rem] border-t border-rule pt-6">
            {lead && <p className="font-sans text-[1.05rem] leading-[1.75] text-grey">{lead}</p>}
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Link
                href={primary.href}
                className="hero-btn hero-btn--oxblood"
              >
                {primary.label}
              </Link>
              <Link
                href={secondary.href}
                className="hero-btn hero-btn--outline"
              >
                {secondary.label} →
              </Link>
            </div>
          </div>
        </div>

        {project && (
          <Link href={`/work/${project.slug}`} className="group block md:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden bg-limestone md:aspect-auto md:h-[min(68vh,44rem)]">
              <Image
                src={project.image.src}
                alt={project.image.alt || project.name}
                fill
                priority
                sizes="(max-width:768px) 100vw, 42vw"
                className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.2,0.6,0.2,1)] group-hover:scale-[1.03]"
                style={project.image.pos ? { objectPosition: project.image.pos } : undefined}
              />
            </div>
            <div className="mt-3 flex items-center justify-between gap-6 rounded-[2rem] border border-ink/70 px-[clamp(1.1rem,2vw,1.6rem)] py-3">
              <p className="min-w-0 font-serif leading-[1.15] text-ink text-[clamp(1.1rem,1.5vw,1.4rem)]">
                {project.name}
              </p>
              <p className="eyebrow shrink-0 text-ink">
                {t(KIND_KEY[project.kind])} →
              </p>
            </div>
          </Link>
        )}
      </div>
    </section>
  );
}
