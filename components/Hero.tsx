"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useSiteSettings } from "@/components/SiteSettings";
import type { HomeContent } from "@/lib/cms/types";

/**
 * The cover page. A full-bleed cinematic photograph with one centred column:
 * monogram → services → hairline → one line of intent → two equal buttons →
 * studios note. The photograph carries the emotion; type quietly supports.
 * Content comes from Sanity → Homepage → Hero.
 */
export default function Hero({ content }: { content: HomeContent["hero"] }) {
  const { logoLight } = useSiteSettings();
  const { image, services, intro, primary, secondary, note } = content;
  // Service words sit in balanced pairs — one line on desktop, two on phones.
  const pairs: string[][] = [];
  for (let i = 0; i < services.length; i += 2) pairs.push(services.slice(i, i + 2));
  return (
    <section className="hero" aria-label="noova">
      <Image
        src={image.src}
        alt={image.alt ?? ""}
        fill
        priority
        sizes="100vw"
        className="hero-media"
        style={image.pos ? { objectPosition: image.pos } : undefined}
      />
      <div className="hero-overlay" aria-hidden />

      <div className="wrap hero-lockup">
        {/* Monogram — the studio's quiet signature */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoLight.src}
          alt={logoLight.alt || "noova"}
          className="hero-mono"
          width={74}
          height={67}
        />
        {/* Services in two balanced pairs — one line on desktop, two on phones */}
        {pairs.length > 0 && (
          <p className="eyebrow hero-services">
            {pairs.map((pair, i) => (
              <span key={i} style={{ display: "contents" }}>
                {i > 0 && (
                  <span className="sep hero-services__mid" aria-hidden>
                    ·
                  </span>
                )}
                <span className="hero-services__pair">
                  {pair[0]}
                  {pair[1] && (
                    <>
                      <span className="sep" aria-hidden>
                        ·
                      </span>
                      {pair[1]}
                    </>
                  )}
                </span>
              </span>
            ))}
          </p>
        )}

        <span className="hero-rule" aria-hidden />

        {/* The page's one <h1>: the line that says what noova does. Styled
            by .hero-intro, so it looks exactly like the old paragraph. */}
        <h1 className="hero-intro">{intro}</h1>

        <div className="hero-actions">
          <Link href={primary.href} className="hero-btn hero-btn--light">
            {primary.label}
          </Link>
          <Link href={secondary.href} className="hero-btn hero-btn--oxblood">
            {secondary.label}
          </Link>
        </div>
        {note && <p className="hero-note">{note}</p>}
      </div>
    </section>
  );
}
