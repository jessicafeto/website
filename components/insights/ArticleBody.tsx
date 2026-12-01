import Image from "next/image";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { imageUrl } from "@/sanity/lib/image";

/**
 * Renders an article's rich text in the same editorial measure and type as the
 * founder's story page (app/[locale]/story) — paragraphs, chapter headings,
 * quotes, links and inline images.
 */
const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="mt-6 font-sans text-[1.0625rem] leading-[1.85] text-grey">{children}</p>
    ),
    h2: ({ children }) => (
      <h2 className="mt-20 font-sans font-bold tracking-[-0.01em] text-[clamp(1.4rem,2.3vw,1.9rem)] leading-tight text-ink">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-12 font-sans font-bold text-[1.2rem] leading-snug text-ink">{children}</h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-12 border-l border-oxblood pl-6 font-serif italic text-[1.45rem] leading-relaxed text-ink">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="mt-6 list-disc space-y-3 pl-6 font-sans text-[1.0625rem] leading-[1.8] text-grey marker:text-oxblood">{children}</ul>
    ),
    number: ({ children }) => (
      <ol className="mt-6 list-decimal space-y-3 pl-6 font-sans text-[1.0625rem] leading-[1.8] text-grey marker:text-oxblood">{children}</ol>
    ),
  },
  marks: {
    strong: ({ children }) => <strong className="font-bold text-ink">{children}</strong>,
    link: ({ children, value }) => {
      const href: string = value?.href ?? "#";
      const external = /^https?:\/\//.test(href);
      return (
        <a
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="text-oxblood underline decoration-rule underline-offset-[3px] transition-colors duration-300 hover:decoration-oxblood"
        >
          {children}
        </a>
      );
    },
  },
  types: {
    image: ({ value }) => {
      const m = String(value?.asset?._ref ?? "").match(/-(\d+)x(\d+)-/);
      if (!m) return null;
      return (
        <figure className="my-14">
          <Image
            src={imageUrl(value)}
            alt={value.alt ?? ""}
            width={Number(m[1])}
            height={Number(m[2])}
            sizes="(max-width:736px) 100vw, 736px"
            className="h-auto w-full"
          />
          {value.caption && (
            <figcaption className="mt-3 font-sans text-[0.85rem] leading-relaxed text-grey">{value.caption}</figcaption>
          )}
        </figure>
      );
    },
  },
};

export default function ArticleBody({ value }: { value: unknown[] }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <PortableText value={value as any} components={components} />;
}
