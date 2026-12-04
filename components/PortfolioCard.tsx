import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Img } from "@/lib/cms/types";

/**
 * One project in the portfolio, the same on the homepage and on /work:
 * a compact photo, then the brand name with a round arrow, then what we did
 * ("Branding, Creative & Social"). No industry label. `note` is an optional
 * small oxblood line for work that isn't a client project (concept, research).
 */
export default function PortfolioCard({
  slug,
  name,
  services,
  image,
  note,
  sizes = "(max-width: 640px) 100vw, 50vw",
}: {
  slug: string;
  name: string;
  services?: string;
  image: Img | null;
  note?: string;
  sizes?: string;
}) {
  return (
    <Link href={`/work/${slug}`} className="group block">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[0.75rem] bg-[#efe9df]">
        {image?.src && (
          <Image
            src={image.src}
            alt={image.alt || name}
            fill
            sizes={sizes}
            className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.2,0.6,0.2,1)] group-hover:scale-[1.04]"
            style={image.pos ? { objectPosition: image.pos } : undefined}
          />
        )}
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-serif leading-[1.15] text-ink text-[clamp(1.3rem,1.8vw,1.6rem)] transition-colors duration-300 group-hover:text-oxblood">
            {name}
          </h3>
          {services && (
            <p className="mt-1.5 font-sans text-[0.75rem] uppercase leading-[1.5] tracking-[0.14em] text-grey">
              {services}
            </p>
          )}
          {note && (
            <p className="mt-1 font-sans text-[0.75rem] uppercase leading-[1.5] tracking-[0.14em] text-oxblood">
              {note}
            </p>
          )}
        </div>
        <span
          aria-hidden
          className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/70 font-sans text-[1rem] text-ink transition-all duration-300 group-hover:border-oxblood group-hover:bg-oxblood group-hover:text-white"
        >
          ↗
        </span>
      </div>
    </Link>
  );
}
