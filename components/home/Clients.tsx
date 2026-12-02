"use client";

import { FadeUp } from "./Motion";
import type { HomeContent } from "@/lib/cms/types";

/**
 * A quiet trust strip — the brands noova has worked with, shown as restrained
 * grey wordmarks beside a small label; each darkens on hover. Brought back
 * from July 2026. Sits under the hero. Edit the names in
 * Sanity → Homepage → Clients & banner (they're set as text, not logo images).
 */
export default function Clients({ content }: { content: HomeContent["clients"] }) {
  if (!content.names.length) return null;
  return (
    <section className="border-t border-rule bg-white">
      <div className="wrap py-[clamp(2.75rem,6vh,4.5rem)]">
        <FadeUp>
          <div className="flex flex-col items-center gap-7 lg:flex-row lg:justify-center lg:gap-14">
            <p className="eyebrow whitespace-nowrap text-grey">{content.label}</p>
            <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 sm:gap-x-14">
              {content.names.map((client) => (
                <span
                  key={client}
                  className="font-sans text-[1.05rem] leading-none text-light transition-colors duration-500 hover:text-ink"
                >
                  {client}
                </span>
              ))}
            </div>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
