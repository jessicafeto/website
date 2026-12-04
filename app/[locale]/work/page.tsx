import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PortfolioCard from "@/components/PortfolioCard";
import RevealText from "@/components/RevealText";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/home/Footer";
import { FadeUp } from "@/components/home/Motion";
import { getProjects } from "@/lib/cms";
import type { ProjectKind } from "@/lib/cms/types";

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
 * The Portfolio page (URL /work): every published project (Sanity → Portfolio,
 * in that order) as PortfolioCards in a two-column grid, the same cards as the
 * homepage. Concepts and research carry a small note so they aren't mistaken
 * for client work.
 */
export default async function WorkPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("workIndex");
  const projects = (await getProjects(locale)).filter((p) => p.slug);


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
            <RevealText text={t("title")} />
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
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 md:gap-y-16">
            {projects.map((p, i) => (
              <li key={p.slug}>
                <FadeUp delay={(i % 2) * 0.1}>
                  <PortfolioCard
                    slug={p.slug}
                    name={p.name}
                    services={p.meta}
                    image={p.cover ?? { src: p.heroImage, w: 1600, h: 1200, pos: p.heroPos, alt: p.heroAlt }}
                    note={p.kind && p.kind !== "client" ? t(KIND_KEY[p.kind]) : undefined}
                  />
                </FadeUp>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <Footer />
    </>
  );
}
