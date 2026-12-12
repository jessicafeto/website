"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Link } from "@/i18n/navigation";
import type { HomeContent } from "@/lib/cms/types";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The cover: white and led by words alone. The headline (the page's one h1)
 * is left-aligned text in a block centred on the page; below it, the optional
 * supporting sentence on the left and the two buttons on the right.
 *
 * Motion: the headline rises word by word from behind a mask, then the
 * sentence and buttons fade up. Scrolling
 * away lifts and softens the headline. With reduced motion, it simply shows.
 * Content comes from Sanity → Homepage → Hero.
 */
export default function Hero({ content }: { content: HomeContent["hero"] }) {
  const { eyebrow, intro, lead, primary, secondary } = content;
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const headY = useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]);
  const headOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.25]);

  // Phrases split after each comma ("Creative direction," / "measured.")
  // and each phrase stays on one line.
  const phrases = intro.split(/(?<=,)\s+/).map((p) => p.split(" "));
  const wordCount = phrases.flat().length;
  // One continuous wave: each word starts while the one before is still
  // rising, so the headline flows up rather than stepping word by word.
  const STEP = 0.14;
  const DURATION = 1.25;
  const afterWords = 0.2 + (wordCount - 1) * STEP + DURATION * 0.6;

  return (
    <section ref={ref} className="hero-fold bg-white" aria-label="noova">
      <div className="wrap pt-[calc(82px+clamp(3rem,10vh,7rem))] pb-[clamp(4rem,11vh,7.5rem)]">
        {eyebrow && <p className="eyebrow mb-6 text-ink">{eyebrow}</p>}
        <motion.h1
          style={reduce ? undefined : { y: headY, opacity: headOpacity }}
          className="mx-auto w-fit text-balance text-left font-serif font-normal text-ink leading-[0.9] tracking-[-0.035em] text-[clamp(2rem,10.5vw,10.5rem)]"
        >
          {phrases.map((phrase, p) => {
            const before = phrases.slice(0, p).flat().length;
            // The phrase after the last comma ("measured.") is in the oxblood signature.
            const accent = phrases.length > 1 && p === phrases.length - 1;
            return (
              <span key={p} className={accent ? "text-signature" : undefined}>
                <span className="whitespace-nowrap">
                  {phrase.map((w, j) => (
                    <span key={j}>
                      {reduce ? (
                        w
                      ) : (
                        /* Mask: room for descenders, so "y" isn't clipped */
                        <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
                          <motion.span
                            className="inline-block"
                            initial={{ y: "105%", opacity: 0, filter: "blur(6px)" }}
                            animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
                            transition={{ duration: DURATION, ease: EASE, delay: 0.2 + (before + j) * STEP }}
                          >
                            {w}
                          </motion.span>
                        </span>
                      )}
                      {j < phrase.length - 1 && " "}
                    </span>
                  ))}
                </span>
                {p < phrases.length - 1 && " "}
              </span>
            );
          })}
        </motion.h1>

        <div className="relative mt-[clamp(2.5rem,7vh,4.5rem)] grid gap-8 pt-6 md:grid-cols-12 md:items-start">
          {lead && (
            <motion.p
              className="font-sans text-[1.05rem] leading-[1.75] text-grey md:col-span-5"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: afterWords }}
            >
              {lead}
            </motion.p>
          )}
          <motion.div
            className="flex flex-col gap-3 sm:flex-row sm:flex-wrap md:col-span-6 md:col-start-7 md:justify-end"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: afterWords + 0.12 }}
          >
            <Link href={primary.href} className="hero-btn hero-btn--pill hero-btn--oxblood whitespace-nowrap">
              {primary.label}
            </Link>
            <Link href={secondary.href} className="hero-btn hero-btn--pill hero-btn--outline whitespace-nowrap">
              {secondary.label} →
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
