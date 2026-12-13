import Image from "next/image";
import { BookCallLine } from "@/components/booking/BookCall";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/home/Footer";
import { FadeUp } from "@/components/home/Motion";
import type { Block } from "@/content/caseStudies";
import type { CaseStudy } from "@/lib/cms/types";

/**
 * Inline markup for report text: **bold** and [label](https://url).
 * Rendered as React nodes (no raw HTML), links open in a new tab.
 */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g);
  return (
    <>
      {parts.map((p, i) => {
        const bold = p.match(/^\*\*([^*]+)\*\*$/);
        if (bold) return <strong key={i} className="font-bold text-ink">{bold[1]}</strong>;
        const link = p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
        if (link)
          return (
            <a
              key={i}
              href={link[2]}
              target="_blank"
              rel="noopener noreferrer"
              className="text-oxblood underline decoration-rule underline-offset-[3px] transition-colors duration-300 hover:decoration-oxblood"
            >
              {link[1]}
            </a>
          );
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

/** One block in the image rhythm. Images render at natural aspect — never cropped. */
function BlockView({ block, alt }: { block: Block; alt: string }) {
  if (block.kind === "caption") {
    return (
      <div className="wrap text-center">
        <FadeUp>
          <div className="mx-auto max-w-[640px]">
            <h2 className="font-sans font-bold text-ink text-[clamp(1.35rem,2.3vw,1.85rem)] leading-tight tracking-[-0.01em]">
              {block.label}
            </h2>
            <p className="mx-auto mt-4 max-w-[520px] font-sans text-[1rem] leading-[1.8] text-grey">
              {block.note}
            </p>
          </div>
        </FadeUp>
      </div>
    );
  }

  if (block.kind === "findings") {
    return (
      <div className="wrap">
        <FadeUp>
          <div className="mx-auto max-w-[880px]">
            <p className="eyebrow text-center text-oxblood">{block.label}</p>
            <dl className="mt-8 border-t border-rule">
              {block.items.map((it) => (
                <div
                  key={it.k}
                  className="grid grid-cols-1 gap-2 border-b border-rule py-6 md:grid-cols-[220px_1fr] md:gap-8"
                >
                  <dt className="eyebrow pt-1 text-grey">{it.k}</dt>
                  <dd className="font-sans text-[1rem] leading-[1.8] text-ink">
                    {it.v}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </FadeUp>
      </div>
    );
  }

  if (block.kind === "heading") {
    return (
      <div className="wrap">
        <div className="mx-auto max-w-[760px]">
          {block.eyebrow && <p className="eyebrow text-oxblood">{block.eyebrow}</p>}
          <h2 className="mt-4 font-sans font-bold text-ink text-[clamp(1.45rem,2.6vw,2.05rem)] leading-[1.2] tracking-[-0.01em]">
            {block.text}
          </h2>
        </div>
      </div>
    );
  }

  if (block.kind === "prose") {
    return (
      <div className="wrap">
        <div className="mx-auto max-w-[760px] space-y-6">
          {block.paras.map((p, i) => (
            <p key={i} className="font-sans text-[1.05rem] leading-[1.85] text-grey">
              <Inline text={p} />
            </p>
          ))}
        </div>
      </div>
    );
  }

  if (block.kind === "list") {
    const Tag = block.ordered ? "ol" : "ul";
    return (
      <div className="wrap">
        <Tag
          className={`mx-auto max-w-[760px] space-y-3 pl-6 font-sans text-[1.05rem] leading-[1.8] text-grey ${block.ordered ? "list-decimal" : "list-disc"} marker:text-oxblood`}
        >
          {block.items.map((it, i) => (
            <li key={i}>
              <Inline text={it} />
            </li>
          ))}
        </Tag>
      </div>
    );
  }

  if (block.kind === "stats") {
    return (
      <div className="wrap">
        <FadeUp>
          <dl className="mx-auto grid max-w-[980px] grid-cols-2 gap-x-8 gap-y-10 border-y border-rule py-10 text-center md:grid-cols-4">
            {block.items.map((it) => (
              <div key={it.label}>
                <dt className="sr-only">{it.label}</dt>
                <dd className="font-serif text-oxblood text-[clamp(2rem,4vw,3rem)] leading-none">
                  {it.value}
                </dd>
                <p className="mx-auto mt-3 max-w-[200px] font-sans text-[0.85rem] leading-snug text-grey">
                  {it.label}
                </p>
              </div>
            ))}
          </dl>
        </FadeUp>
      </div>
    );
  }

  if (block.kind === "chart") {
    return (
      <div className="wrap">
        <FadeUp>
          <figure className="mx-auto max-w-[980px]">
            <Image
              src={block.src}
              alt={block.alt}
              width={block.w}
              height={block.h}
              sizes="(max-width:980px) 100vw, 980px"
              className="h-auto w-full"
            />
            <figcaption className="mx-auto mt-4 max-w-[760px] font-sans text-[0.85rem] leading-relaxed text-grey">
              <Inline text={block.caption} />
            </figcaption>
          </figure>
        </FadeUp>
      </div>
    );
  }

  if (block.kind === "table") {
    return (
      <div className="wrap">
        <div className="mx-auto max-w-[980px] overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left font-sans text-[0.9rem] leading-relaxed">
            <thead>
              <tr className="border-b border-ink">
                {block.head.map((h) => (
                  <th key={h} className="eyebrow py-3 pr-6 align-bottom font-normal text-grey">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((r, i) => (
                <tr key={i} className="border-b border-rule align-top">
                  {r.map((c, j) => (
                    <td key={j} className={`py-4 pr-6 ${j === 0 ? "text-ink" : "text-grey"}`}>
                      <Inline text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {block.note && (
            <p className="mt-4 font-sans text-[0.85rem] leading-relaxed text-grey">
              <Inline text={block.note} />
            </p>
          )}
        </div>
      </div>
    );
  }

  if (block.kind === "duo") {
    return (
      <div className="mx-auto w-full max-w-[1600px] px-[clamp(1.25rem,5vw,5rem)]">
        <div className="grid grid-cols-1 gap-[clamp(1rem,3vw,2.5rem)] sm:grid-cols-2">
          {block.items.map((im) => (
            <FadeUp key={im.src}>
              <div className="relative overflow-hidden film-grain-soft">
                <Image
                  src={im.src}
                  alt={alt}
                  width={im.w}
                  height={im.h}
                  sizes="(max-width:640px) 100vw, 50vw"
                  className="h-auto w-full"
                />
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    );
  }

  if (block.kind === "portrait") {
    return (
      <div className="mx-auto w-full max-w-[860px] px-[clamp(1.25rem,5vw,5rem)]">
        <FadeUp>
          <div className="relative overflow-hidden film-grain-soft">
            <Image
              src={block.src}
              alt={alt}
              width={block.w}
              height={block.h}
              sizes="(max-width:860px) 100vw, 860px"
              className="h-auto w-full"
            />
          </div>
        </FadeUp>
      </div>
    );
  }

  // full
  return (
    <div className="mx-auto w-full max-w-[1600px] px-[clamp(1.25rem,5vw,5rem)]">
      <FadeUp>
        <div className="relative overflow-hidden film-grain-soft">
          <Image
            src={block.src}
            alt={alt}
            width={block.w}
            height={block.h}
            sizes="(max-width:1600px) 100vw, 1600px"
            className="h-auto w-full"
          />
        </div>
      </FadeUp>
    </div>
  );
}

/**
 * Case study. Facts first: type, giant title and one line, a facts table
 * beside the cover image → overview → a rhythm of mixed image blocks → next
 * project.
 * Content comes from Sanity → Portfolio; UI labels from `caseStudy`.
 *
 * The optional Challenge / Strategy / Execution / Results texts render as
 * heading-and-note sections (the existing caption layout), and gallery images
 * as full-width frames — so new fields never introduce a new visual language.
 */
export default async function CaseStudyPage({ cs, next }: { cs: CaseStudy; next: CaseStudy }) {
  const t = await getTranslations("caseStudy");
  const tw = await getTranslations("workIndex");
  const kind = cs.kind ?? "client";
  const kindLabel = tw(kind === "concept" ? "kindConcept" : kind === "research" ? "kindResearch" : "kindClient");
  const imgAlt = `${cs.name} — ${cs.category}`;
  const projectHost = cs.projectUrl
    ? cs.projectUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")
    : "";

  // The facts table: only rows that have a value.
  const facts = [
    { label: t("type"), value: kindLabel },
    { label: t("year"), value: cs.year },
    { label: t("location"), value: cs.location },
    { label: t("industry"), value: cs.snapshot.industry },
    { label: t("services"), value: cs.snapshot.services.join(", ") },
    { label: t("timeline"), value: cs.snapshot.timeline },
    { label: t("deliverables"), value: cs.snapshot.deliverables.join(", ") },
    { label: t("website"), value: projectHost, href: cs.projectUrl },
  ].filter((f): f is { label: string; value: string; href?: string } => Boolean(f.value));

  // Story texts become caption sections ahead of the image rhythm; gallery
  // images follow it as full-width frames.
  const blocks: Block[] = [
    ...(cs.story ?? []).map((s) => ({ kind: "caption" as const, label: t(s.key), note: s.text })),
    ...cs.blocks,
    ...(cs.gallery ?? []).map((g) => ({ kind: "full" as const, src: g.src, w: g.w, h: g.h })),
  ];

  return (
    <>
      <SiteHeader />

      <main className="bg-white">
        {/* Section 1 — facts first: type, a giant title and one line, then a
            facts table beside the cover image. */}
        <section className="wrap pt-[calc(82px+clamp(3rem,9svh,6rem))]">
          <FadeUp>
            <p className={`eyebrow ${kind === "client" ? "text-grey" : "text-oxblood"}`}>{kindLabel}</p>
          </FadeUp>
          <div className="mt-6 grid gap-8 md:grid-cols-12 md:items-end">
            <h1
              className={`font-serif text-ink leading-[0.95] tracking-[-0.02em] [overflow-wrap:anywhere] md:col-span-8 ${
                // Long names (e.g. a report title) step down so the cover stays in view.
                cs.name.length > 22 ? "text-[clamp(2.6rem,5.6vw,5.25rem)]" : "text-[clamp(3rem,9vw,8.5rem)]"
              }`}
            >
              {cs.name}
            </h1>
            {cs.overviewHeading && (
              <p className="font-sans text-[1rem] leading-[1.7] text-grey md:col-span-4 md:pb-3">
                {cs.overviewHeading}
              </p>
            )}
          </div>
        </section>

        <section className="wrap mt-[clamp(2.5rem,7svh,4.5rem)]">
          <div className="grid gap-10 md:grid-cols-12 md:gap-x-[clamp(1.5rem,3vw,3rem)]">
            <dl className="self-end border-t border-ink/70 md:col-span-5">
              {facts.map((f) => (
                <div key={f.label} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-rule py-3.5">
                  <dt className="eyebrow pt-[3px] text-grey">{f.label}</dt>
                  <dd className="font-sans text-[0.95rem] leading-[1.6] text-ink">
                    {f.href ? (
                      <a
                        href={f.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-rule underline-offset-[3px] transition-colors duration-300 hover:text-oxblood hover:decoration-oxblood"
                      >
                        {f.value}
                      </a>
                    ) : (
                      f.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="relative order-first aspect-[4/3] overflow-hidden bg-limestone film-grain-soft md:order-none md:col-span-7">
              <Image
                src={cs.heroImage}
                alt={cs.heroAlt || cs.name}
                fill
                priority
                sizes="(max-width:768px) 100vw, 58vw"
                className="object-cover"
                style={cs.heroPos ? { objectPosition: cs.heroPos } : undefined}
              />
            </div>
          </div>
        </section>

        {/* Section 2 — overview */}
        {cs.overview && (
          <section className="wrap pt-[clamp(5rem,13svh,9rem)] pb-[clamp(3rem,8svh,6rem)]">
            <div className="mx-auto max-w-[760px]">
              <FadeUp>
                <p className="eyebrow text-oxblood">{t("theProject")}</p>
              </FadeUp>
              <FadeUp delay={0.1}>
                <p className="mt-6 font-sans text-[1.05rem] leading-[1.85] text-grey">{cs.overview}</p>
              </FadeUp>
            </div>
          </section>
        )}

        {/* Sections 4 & 5 — image rhythm */}
        <section className="pb-[clamp(3rem,8svh,6rem)]">
          {blocks.map((b, i) => {
            const prev = blocks[i - 1];
            const afterCaption = prev?.kind === "caption";
            const reportKinds = ["prose", "list", "table"];
            const gap =
              b.kind === "heading"
                ? "mt-[clamp(4.5rem,11svh,7.5rem)]"
                : reportKinds.includes(b.kind)
                  ? "mt-8"
                  : b.kind === "chart" || b.kind === "stats"
                    ? "mt-[clamp(2.5rem,6svh,4rem)]"
                    : b.kind === "caption" || b.kind === "findings"
                ? "mt-[clamp(5.5rem,15svh,11rem)]"
                : afterCaption
                  ? "mt-[clamp(1.75rem,4svh,3rem)]"
                  : "mt-[clamp(5rem,13svh,10rem)]";
            return (
              <div key={i} className={gap}>
                <BlockView block={b} alt={imgAlt} />
              </div>
            );
          })}

          {cs.finalImage && (
            <div className="mt-[clamp(5rem,13svh,10rem)]">
              <div className="mx-auto w-full max-w-[1600px] px-[clamp(1.25rem,5vw,5rem)]">
                <FadeUp>
                  <div className="relative overflow-hidden film-grain-soft">
                    <Image
                      src={cs.finalImage.src}
                      alt={imgAlt}
                      width={cs.finalImage.w}
                      height={cs.finalImage.h}
                      sizes="(max-width:1600px) 100vw, 1600px"
                      className="h-auto w-full"
                    />
                  </div>
                </FadeUp>
              </div>
            </div>
          )}
        </section>

        {/* Section 6 — next project */}
        <BookCallLine source="work" />

        <section className="wrap border-t border-rule py-[clamp(6rem,15svh,11rem)] text-center">
          <FadeUp>
            <p className="eyebrow text-grey">{t("nextProject")}</p>
          </FadeUp>
          <FadeUp delay={0.1}>
            <Link href={`/work/${next.slug}`} className="group mt-10 block">
              <div className="relative mx-auto aspect-[16/10] w-full max-w-[1100px] overflow-hidden bg-paper md:aspect-[2.2/1]">
                <div className="absolute inset-0 isolate overflow-hidden film-grain-soft">
                  <Image
                    src={next.heroImage}
                    alt={next.name}
                    fill
                    sizes="(max-width:1100px) 100vw, 1100px"
                    style={next.heroPos ? { objectPosition: next.heroPos } : undefined}
                    className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.2,0.6,0.2,1)] group-hover:scale-[1.04]"
                  />
                </div>
                <div
                  className="absolute inset-0 bg-black/30 transition-colors duration-500 group-hover:bg-black/45"
                  aria-hidden
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <h2 className="font-sans font-bold text-white text-[clamp(1.6rem,3.5vw,2.8rem)] tracking-[0.12em]">
                    {next.name}
                  </h2>
                </div>
              </div>
            </Link>
          </FadeUp>
        </section>
      </main>

      <Footer />
    </>
  );
}
