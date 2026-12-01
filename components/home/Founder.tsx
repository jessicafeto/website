"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { FadeUp } from "./Motion";
import type { HomeContent } from "@/lib/cms/types";

/**
 * Founder — editorial profile.
 * Portrait on the right, text leading on the left.
 * Content: Sanity → Homepage → Founder.
 */
export default function Founder({ content }: { content: HomeContent["founder"] }) {
  const { image } = content;

  return (
    <section id="founder" className="border-t border-rule bg-white">
      <div className="wrap py-[clamp(4.5rem,8vw,6rem)]">
        <div className="grid items-start gap-[clamp(2rem,3vw,3.5rem)] lg:grid-cols-[1fr_1fr]">
          {/* Portrait */}
          <FadeUp className="lg:order-2">
            <div className="relative aspect-[5/6] overflow-hidden">
              <Image
                src={image.src}
                alt={image.alt ?? ""}
                fill
                sizes="(max-width:768px) 100vw, 48vw"
                className="object-cover"
                style={image.pos ? { objectPosition: image.pos } : undefined}
                priority
              />
            </div>
          </FadeUp>

          {/* Content */}
          <div className="pt-2 lg:order-1">
            <FadeUp>
              <p className="eyebrow mb-6 tracking-[0.22em] text-grey">
                {content.label}
              </p>
            </FadeUp>

            <FadeUp delay={0.08}>
              <h2
                className="
                  max-w-[13ch]
                  font-serif
                  italic
                  leading-[0.94]
                  text-ink
                  text-[clamp(3.2rem,4.8vw,4.9rem)]
                "
              >
                {content.headingA}
                {content.headingB && (
                  <>
                    <br />
                    {content.headingB}
                  </>
                )}
              </h2>
            </FadeUp>

            <div className="mt-10 max-w-[41ch]">
              {content.paragraphs.map((p, i) => (
                <FadeUp key={i} delay={0.16 + i * 0.08}>
                  <p
                    className={`${i > 0 ? "mt-7 " : ""}font-sans text-[0.95rem] leading-[1.7] text-neutral-600`}
                  >
                    {p}
                  </p>
                </FadeUp>
              ))}

              <FadeUp delay={0.16 + content.paragraphs.length * 0.08}>
                <Link
                  href={content.cta.href}
                  className="mt-12 inline-block font-sans text-[0.82rem] uppercase tracking-[0.24em] text-oxblood transition-opacity duration-300 hover:opacity-60"
                >
                  {content.cta.label}
                </Link>
              </FadeUp>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
