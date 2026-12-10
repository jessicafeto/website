"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { FadeUp } from "./Motion";
import type { HomeContent } from "@/lib/cms/types";

/**
 * What we do. On the left the label, the heading (light, mixed case, like
 * the hero) and the short introduction with a link at the foot; on the right
 * the services, three across and two down on desktop. Each card: the number in oxblood, the
 * name, and a softly rounded landscape photo (the descriptions live on /services)
 * (3 : 2). Until a photo is added in Sanity, a quiet placeholder panel.
 * Content: Sanity → Homepage → Introduction & pillars.
 */
export default function Belief({
  intro,
  services,
}: {
  intro: HomeContent["intro"];
  services: HomeContent["services"];
}) {
  return (
    <section id="welcome" className="bg-white">
      <div className="wrap grid gap-14 py-[clamp(5rem,12vh,7.5rem)] lg:grid-cols-12 lg:gap-10">
        {/* Left: label, heading, and the introduction at the foot */}
        <div className="flex flex-col lg:col-span-4">
          <FadeUp>
            <p className="eyebrow text-grey">{intro.label}</p>
          </FadeUp>
          <FadeUp delay={0.1}>
            <h2 className="mt-6 max-w-[11ch] text-balance font-serif font-light leading-[0.95] tracking-[-0.03em] text-ink text-[clamp(2.6rem,4.4vw,4rem)]">
              {intro.heading}
            </h2>
          </FadeUp>
          <FadeUp delay={0.2} className="mt-8 lg:mt-auto">
            <p className="max-w-[24rem] font-sans text-[1.02rem] leading-[1.75] text-grey">{intro.text}</p>
            {intro.cta.label && (
              <Link
                href={intro.cta.href}
                className="hero-btn hero-btn--pill hero-btn--outline mt-8 whitespace-nowrap"
                style={{ display: "inline-block" }}
              >
                {intro.cta.label} →
              </Link>
            )}
          </FadeUp>
        </div>

        {/* Right: the pillars */}
        <FadeUp delay={0.3} className="lg:col-span-8">
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-14">
            {services.map((item, i) => {
              return (
                <li key={item.href + i}>
                  <Link href={item.href} className="group flex h-full flex-col">
                    <div className="flex items-center justify-between">
                      <span className="eyebrow text-oxblood">{item.no}</span>
                      <span
                        aria-hidden
                        className="font-sans text-[0.9rem] text-grey transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-oxblood"
                      >
                        ↗
                      </span>
                    </div>
                    <h3 className="mb-5 mt-3 font-serif font-light leading-[1.05] tracking-[-0.02em] text-ink text-[clamp(1.5rem,1.9vw,1.85rem)] transition-colors duration-300 group-hover:text-oxblood">
                      {item.title}
                    </h3>

                    <div
                      className="relative mt-auto aspect-[3/2] w-full overflow-hidden rounded-[0.75rem]"
                    >
                      {item.image.src ? (
                        <Image
                          src={item.image.src}
                          alt={item.image.alt || item.title}
                          fill
                          sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                          style={item.image.pos ? { objectPosition: item.image.pos } : undefined}
                        />
                      ) : (
                        /* No photo yet (add one in Sanity): a quiet panel with the number */
                        <div
                          aria-hidden
                          className="absolute inset-0 flex items-end bg-[linear-gradient(160deg,#f4f0e9,#e9e2d6)] p-5 transition-colors duration-500"
                        >
                          <span className="font-serif font-light leading-none tracking-[-0.04em] text-[#d3cabb] text-[clamp(3.5rem,5vw,5rem)] transition-colors duration-500 group-hover:text-oxblood/40">
                            {item.no}
                          </span>
                        </div>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </FadeUp>
      </div>
    </section>
  );
}
