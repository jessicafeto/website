import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/home/Footer";
import { FadeUp } from "@/components/home/Motion";
import { getProjects } from "@/lib/cms";
import type { CaseStudy, ProjectKind } from "@/lib/cms/types";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "workIndex" });
  return {
    title: t("metaTitle"),
    description: t("metaDesc"),
    alternates: { canonical: locale === "en" ? "/work" : `/${locale}/work` },
  };
}

const KIND_KEY: Record<ProjectKind, "kindClient" | "kindConcept" | "kindResearch"> = {
  client: "kindClient",
  concept: "kindConcept",
  research: "kindResearch",
};

/**
 * The Work index: every published project (Sanity → Portfolio, in that order).
 * Projects sit in pairs on an asymmetric grid (narrow + wide, then wide +
 * narrow), each under a hairline label bar: name on the left, what the work
 * was and what kind of project it is on the right.
 */
export default async function WorkPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("workIndex");
  const projects = (await getProjects(locale)).filter((p) => p.slug);

  const rows: CaseStudy[][] = [];
  for (let i = 0; i < projects.length; i += 2) rows.push(projects.slice(i, i + 2));

  return (
    <>
      <SiteHeader />

      <main className="bg-white">
        {/* Opening: one large word, two short lines either side */}
        <section className="wrap pt-[calc(82px+clamp(3rem,9vh,6rem))] pb-[clamp(3rem,8vh,5.5rem)]">
          <FadeUp>
            <p className="eyebrow text-oxblood">{t("eyebrow")}</p>
          </FadeUp>
          <h1 className="mt-6 font-serif text-ink leading-[0.9] tracking-[-0.02em] text-[clamp(4.5rem,17vw,14rem)]">
            {t("title")}
          </h1>
          <div className="mt-[clamp(2rem,5vh,3.5rem)] grid gap-6 border-t border-rule pt-6 md:grid-cols-12">
            <p className="font-sans text-[1rem] leading-[1.75] text-ink md:col-span-5">{t("introA")}</p>
            <p className="font-sans text-[1rem] leading-[1.75] text-grey md:col-span-5 md:col-start-8">
              {t("introB")}
            </p>
          </div>
        </section>

        {/* The projects */}
        <section className="wrap pb-[clamp(6rem,15vh,10rem)]">
          <ol className="grid gap-y-[clamp(4rem,10vh,7rem)]">
            {rows.map((row, r) => (
              <li
                key={r}
                className="grid gap-y-[clamp(4rem,10vh,7rem)] gap-x-[clamp(1rem,2vw,1.75rem)] md:grid-cols-12 md:grid-rows-[auto_auto_auto] md:gap-y-3"
              >
                {row.map((p, i) => {
                  const wide = row.length === 1 || (r % 2 === 0 ? i === 1 : i === 0);
                  const span = row.length === 1 ? "md:col-span-12" : wide ? "md:col-span-7" : "md:col-span-5";
                  return <ProjectTile key={p.slug} p={p} span={span} kind={t(KIND_KEY[p.kind ?? "client"])} view={t("view")} />;
                })}
              </li>
            ))}
          </ol>
        </section>
      </main>

      <Footer />
    </>
  );
}

function ProjectTile({ p, span, kind, view }: { p: CaseStudy; span: string; kind: string; view: string }) {
  const image = p.cover ?? { src: p.heroImage, w: 1600, h: 1200, pos: p.heroPos };
  return (
    // On desktop each tile spans three shared rows (label bar, image, caption),
    // so bars and images line up across a row even when a name wraps.
    <Link href={`/work/${p.slug}`} className={`group block md:row-span-3 md:grid md:grid-rows-subgrid ${span}`}>
      {/* Label bar */}
      <div className="flex items-center justify-between gap-6 rounded-[2rem] border border-ink/70 px-[clamp(1.1rem,2vw,1.6rem)] py-3 transition-colors duration-500 group-hover:border-oxblood">
        <h2 className="min-w-0 font-serif leading-[1.1] text-ink text-[clamp(1.35rem,2vw,1.85rem)] transition-colors duration-500 group-hover:text-oxblood">
          {p.name}
        </h2>
        <div className="shrink-0 text-right">
          <p className={`eyebrow ${p.kind && p.kind !== "client" ? "text-oxblood" : "text-ink"}`}>{kind}</p>
          {p.year && <p className="eyebrow mt-0.5 text-grey">{p.year}</p>}
        </div>
      </div>

      {/* Image: equal height across a row on desktop, 4:3 on phones */}
      <div className="relative mt-3 aspect-[4/3] md:mt-0 overflow-hidden bg-limestone md:aspect-auto md:h-[clamp(24rem,40vw,34rem)]">
        {image.src && (
          <Image
            src={image.src}
            alt={image.alt || p.heroAlt || p.name}
            fill
            sizes={span === "md:col-span-12" ? "100vw" : span === "md:col-span-7" ? "(max-width:768px) 100vw, 58vw" : "(max-width:768px) 100vw, 42vw"}
            className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.2,0.6,0.2,1)] group-hover:scale-[1.03]"
            style={image.pos ? { objectPosition: image.pos } : undefined}
          />
        )}
      </div>

      {/* What the work was, and the way in */}
      <div className="mt-3 flex items-baseline justify-between gap-6 md:mt-0">
        {p.meta && <p className="eyebrow min-w-0 text-grey">{p.meta}</p>}
        <span className="eyebrow ml-auto shrink-0 text-ink transition-colors duration-500 group-hover:text-oxblood">
          {view} →
        </span>
      </div>
    </Link>
  );
}
