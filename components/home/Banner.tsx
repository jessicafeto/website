"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { HomeContent } from "@/lib/cms/types";

/**
 * A full-width photograph from our own work with a short statement over it,
 * centred in white capitals, and one link. Sits under the clients strip.
 * Edit it in Sanity → Homepage → Clients & banner.
 */
export default function Banner({ content }: { content: HomeContent["banner"] }) {
  const { image, text, cta } = content;
  if (!image.src || !text) return null;

  return (
    <section className="relative isolate flex min-h-[clamp(28rem,82vh,48rem)] items-center justify-center overflow-hidden">
      <Image
        src={image.src}
        alt={image.alt ?? ""}
        fill
        sizes="100vw"
        className="-z-20 object-cover"
        style={image.pos ? { objectPosition: image.pos } : undefined}
      />
      <div className="absolute inset-0 -z-10 bg-[rgba(18,17,15,0.5)]" aria-hidden />

      <div className="wrap py-24 text-center">
        <p className="mx-auto max-w-[30ch] whitespace-pre-line font-sans font-normal uppercase leading-[1.12] tracking-[-0.01em] text-white text-[clamp(1.6rem,3.4vw,2.9rem)]">
          {text}
        </p>
        {cta.label && (
          <Link
            href={cta.href}
            className="eyebrow mt-10 inline-block underline decoration-white/40 underline-offset-[6px] transition-colors duration-300 hover:decoration-white"
            style={{ color: "#fff" }}
          >
            {cta.label} ↗
          </Link>
        )}
      </div>
    </section>
  );
}
