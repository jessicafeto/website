"use client";

import Image from "next/image";
import type { HomeContent } from "@/lib/cms/types";

/**
 * A full-width photograph from our own work with a short statement over it,
 * centred in white capitals. Sits under the clients strip.
 * Full width and deliberately short: 440 px tall on desktop, 360 px on
 * phones (taller only if the text needs it), the photo cropped
 * from its focal point. Best image: landscape about 2.2 : 1, e.g. 3000 × 1400.
 * Edit it in Sanity → Homepage → Clients & banner.
 */
export default function Banner({ content }: { content: HomeContent["banner"] }) {
  const { image, text } = content;
  if (!image.src || !text) return null;

  return (
    <section className="relative isolate flex min-h-[360px] md:min-h-[440px] items-center justify-center overflow-hidden">
      <Image
        src={image.src}
        alt={image.alt ?? ""}
        fill
        sizes="100vw"
        className="-z-20 object-cover"
        style={image.pos ? { objectPosition: image.pos } : undefined}
      />
      <div className="absolute inset-0 -z-10 bg-[rgba(18,17,15,0.5)]" aria-hidden />

      <div className="wrap py-16 md:py-[72px] text-center">
        <p className="mx-auto max-w-[30ch] whitespace-pre-line text-balance font-sans font-normal uppercase leading-[1.12] tracking-[-0.01em] text-white text-[clamp(1.3rem,3.4vw,2.9rem)]">
          {text}
        </p>
      </div>
    </section>
  );
}
