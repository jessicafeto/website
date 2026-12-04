"use client";

import Image from "next/image";
import type { HomeContent } from "@/lib/cms/types";

/**
 * A full-width photograph from our own work with a short statement over it in
 * white capitals. Sits under the clients strip.
 * The statement sits on the left over the calm part of the photo (on phones,
 * on a dark band above it), so the subject on the right stays uncovered. The shade only
 * darkens the text side, so the subject keeps its colour (the oxblood cherry).
 * Full width and deliberately short: 440 px tall on desktop, 360 px on phones
 * (taller only if the text needs it), the photo cropped from its focal point.
 * Best image: wide landscape, subject on the right third, calm on the left.
 * Edit it in Sanity → Homepage → Clients & banner.
 */
export default function Banner({ content }: { content: HomeContent["banner"] }) {
  const { image, text } = content;
  if (!image.src || !text) return null;

  return (
    // Phones: the statement on a dark band, the photo below it (a short box
    // would put the text on the subject). Desktop: the photo fills the banner
    // and the statement sits on its calm left side.
    <section className="relative isolate flex flex-col overflow-hidden bg-[#252422] md:min-h-[440px] md:flex-row md:items-center md:bg-transparent">
      <div className="relative order-2 aspect-[4/3] w-full md:absolute md:inset-0 md:-z-20 md:aspect-auto">
        <Image
          src={image.src}
          alt={image.alt ?? ""}
          fill
          sizes="100vw"
          className="object-cover"
          style={image.pos ? { objectPosition: image.pos } : undefined}
        />
        {/* Phones: melt the top of the photo into the band */}
        <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[#252422] to-transparent md:hidden" aria-hidden />
      </div>
      <div
        className="absolute inset-0 -z-10 hidden md:block md:bg-[linear-gradient(to_right,rgba(18,17,15,0.6)_0%,rgba(18,17,15,0.35)_45%,rgba(18,17,15,0)_70%)]"
        aria-hidden
      />

      <div className="wrap order-1 w-full pb-4 pt-12 md:py-[72px]">
        {/* Width set on a wrapper: the global `p { max-width }` rule beats utilities */}
        <div className="max-w-[20rem] md:max-w-[46%]">
          <p className="whitespace-pre-line text-left font-sans font-normal uppercase leading-[1.12] tracking-[-0.01em] text-white text-balance text-[clamp(1.3rem,2.2vw,2rem)]">
            {text}
          </p>
        </div>
      </div>
    </section>
  );
}
