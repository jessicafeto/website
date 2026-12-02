"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { FadeUp } from "./Motion";
import type { HomeContent } from "@/lib/cms/types";

/**
 * The founder. On the left the label, the title set large and light over two
 * staggered lines ("Founder" / "& Creative Director", the second stepped in),
 * then the story at the foot with a pill button; on the right a large,
 * softly rounded portrait (4 : 5).
 * Content: Sanity → Homepage → Founder.
 */
export default function Founder({ content }: { content: HomeContent["founder"] }) {
  const { image } = content;

  return (
    <section id="founder" className="border-t border-rule bg-white">
      <div className="wrap grid gap-12 py-[clamp(4.5rem,11vh,7rem)] lg:grid-cols-12 lg:gap-10">
        {/* Left: label, title, story */}
        <div className="flex flex-col lg:col-span-5">
          <FadeUp>
            <p className="eyebrow text-grey">{content.label}</p>
          </FadeUp>

          <FadeUp delay={0.08}>
            <h2 className="mt-6 font-serif font-light leading-[0.95] tracking-[-0.035em] text-ink text-[clamp(3rem,5.4vw,5.4rem)]">
              <span className="block">{content.headingA}</span>
              {content.headingB && <span className="block pl-[0.9em]">{content.headingB}</span>}
            </h2>
          </FadeUp>

          <div className="mt-10 max-w-[30rem] lg:mt-auto lg:pt-14">
            {content.paragraphs.map((p, i) => (
              <FadeUp key={i} delay={0.16 + i * 0.06}>
                <p className={`${i > 0 ? "mt-5 " : ""}font-sans text-[1rem] leading-[1.75] text-grey`}>{p}</p>
              </FadeUp>
            ))}

            {content.cta.label && (
              <FadeUp delay={0.16 + content.paragraphs.length * 0.06}>
                <Link
                  href={content.cta.href}
                  className="hero-btn hero-btn--pill hero-btn--outline mt-8 whitespace-nowrap"
                  style={{ display: "inline-block" }}
                >
                  {content.cta.label}
                </Link>
              </FadeUp>
            )}
          </div>
        </div>

        {/* Right: the portrait */}
        <FadeUp delay={0.1} className="lg:col-span-6 lg:col-start-7">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[0.75rem] bg-[#efe9df]">
            {image.src && (
              <Image
                src={image.src}
                alt={image.alt ?? ""}
                fill
                sizes="(max-width:1024px) 100vw, 46vw"
                className="object-cover"
                style={image.pos ? { objectPosition: image.pos } : undefined}
              />
            )}
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
