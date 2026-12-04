"use client";

import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Large display words that rise letter by letter from behind a mask when they
 * scroll into view (once), with the same easing and soft blur as the hero
 * headline. Screen readers get the plain text; with reduced motion it simply
 * shows. Used for "Portfolio" on the homepage and the Portfolio page.
 */
export default function RevealText({
  text,
  className = "",
  step = 0.055,
  delay = 0,
}: {
  text: string;
  className?: string;
  /** Seconds between one letter starting and the next. */
  step?: number;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <span className={className}>{text}</span>;

  const words = text.split(" ");
  let index = 0;

  return (
    <motion.span
      className={className}
      aria-label={text}
      role="text"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.5 }}
    >
      {words.map((word, w) => (
        <span key={w} aria-hidden className="inline-block whitespace-nowrap">
          {/* Mask with room for descenders, so letters like "p" aren't clipped */}
          <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
            {Array.from(word).map((ch, c) => {
              const i = index++;
              return (
                <motion.span
                  key={c}
                  className="inline-block"
                  variants={{
                    hidden: { y: "105%", opacity: 0, filter: "blur(6px)" },
                    shown: {
                      y: "0%",
                      opacity: 1,
                      filter: "blur(0px)",
                      transition: { duration: 1.1, ease: EASE, delay: delay + i * step },
                    },
                  }}
                >
                  {ch}
                </motion.span>
              );
            })}
          </span>
          {w < words.length - 1 && " "}
        </span>
      ))}
    </motion.span>
  );
}
