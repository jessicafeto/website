"use client";

import { useLayoutEffect, useRef, useState } from "react";
import RevealText from "./RevealText";

/**
 * A single display word set in uppercase and sized so its letters run exactly
 * from the left edge of its column to the right edge — the ink of the first
 * letter lines up with the text below on the left, the last letter with the
 * text below on the right. Measures the real glyph shapes (not the letter
 * boxes), re-fits on resize and once the web font has loaded, and keeps the
 * letter-by-letter reveal. Used for "PORTFOLIO".
 */
export default function FitHeading({
  as: Tag = "h2",
  text,
  className = "",
}: {
  as?: "h1" | "h2";
  text: string;
  className?: string;
}) {
  const box = useRef<HTMLHeadingElement>(null);
  const inner = useRef<HTMLSpanElement>(null);
  const [fit, setFit] = useState<{ size: number; shift: number } | null>(null);

  useLayoutEffect(() => {
    const el = box.current;
    const span = inner.current;
    if (!el || !span) return;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    const measure = () => {
      if (!ctx) return;
      const width = el.clientWidth;
      const cs = getComputedStyle(span);
      const word = text.toUpperCase();
      ctx.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
      const m = ctx.measureText(word);
      // Ink width at 100px: from the first letter's left edge to the last
      // letter's right edge, ignoring the empty side bearings.
      const ink = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      if (!ink || !width) return;
      const size = (100 * width) / ink;
      // Pull the word left by the first letter's side bearing.
      const shift = (m.actualBoundingBoxLeft * size) / 100;
      setFit({ size, shift });
    };

    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text]);

  return (
    <Tag ref={box} className={`block w-full overflow-visible uppercase ${className}`}>
      <span
        ref={inner}
        className="inline-block whitespace-nowrap"
        style={
          fit
            ? { fontSize: `${fit.size}px`, marginLeft: `${fit.shift}px`, letterSpacing: 0 }
            : { letterSpacing: 0, visibility: "hidden" }
        }
      >
        <RevealText text={text.toUpperCase()} />
      </span>
    </Tag>
  );
}
