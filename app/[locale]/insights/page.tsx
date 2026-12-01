import type { Metadata } from "next";
import Image from "next/image";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/home/Footer";
import { FadeUp } from "@/components/home/Motion";
import { getPosts } from "@/lib/cms";

/**
 * Insights — the article index, in the language being viewed. Articles are
 * written in Sanity → Insights. Not linked from the navigation until you add
 * a link to /insights in Sanity → Website settings.
 */
type Props = { params: Promise<{ locale: string }> };

const COPY = {
  en: { title: "Insights", intro: "Notes on brands, websites, marketing and the systems behind them.", empty: "New articles are on their way." },
  sq: { title: "Mendime", intro: "Shënime për markat, uebsajtet, marketingun dhe sistemet pas tyre.", empty: "Artikujt e rinj janë në rrugë." },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const c = COPY[locale as "en" | "sq"] ?? COPY.en;
  return {
    title: c.title,
    description: c.intro,
    alternates: { canonical: locale === "en" ? "/insights" : `/${locale}/insights` },
  };
}

export default async function InsightsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const c = COPY[locale as "en" | "sq"] ?? COPY.en;
  const posts = await getPosts(locale);
  const date = new Intl.DateTimeFormat(locale === "sq" ? "sq-AL" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <SiteHeader />
      <main className="bg-white">
        <section className="wrap pt-[calc(82px+clamp(3.5rem,10vh,7rem))] pb-[clamp(3rem,7vh,5rem)]">
          <div className="mx-auto max-w-[46rem] text-center">
            <FadeUp>
              <h1 className="font-serif italic text-ink leading-[1.08] text-[clamp(2.4rem,5vw,4rem)]">{c.title}</h1>
            </FadeUp>
            <FadeUp delay={0.1}>
              <p className="mx-auto mt-8 max-w-[46ch] font-sans text-[1.0625rem] leading-[1.85] text-grey">{c.intro}</p>
            </FadeUp>
          </div>
        </section>

        <section className="wrap pb-[clamp(5rem,12vh,9rem)]">
          {posts.length === 0 ? (
            <p className="text-center font-sans text-grey">{c.empty}</p>
          ) : (
            <div className="grid gap-x-[clamp(1.5rem,3vw,3rem)] gap-y-16 md:grid-cols-2">
              {posts.map((p, i) => (
                <FadeUp key={p.slug} delay={(i % 2) * 0.1}>
                  <Link href={`/insights/${p.slug}`} className="group block">
                    {p.image && (
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <Image
                          src={p.image.src}
                          alt={p.image.alt ?? ""}
                          fill
                          sizes="(max-width:768px) 100vw, 50vw"
                          className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.2,0.6,0.2,1)] group-hover:scale-[1.04]"
                          style={p.image.pos ? { objectPosition: p.image.pos } : undefined}
                        />
                      </div>
                    )}
                    <div className="mt-6 border-t border-ink/80 pt-5">
                      <p className="eyebrow text-oxblood">{p.publishedAt ? date.format(new Date(p.publishedAt)) : ""}</p>
                      <h2 className="mt-3 font-serif italic leading-[1.1] text-ink text-[clamp(1.7rem,2.3vw,2.2rem)] transition-colors duration-500 group-hover:text-oxblood">
                        {p.title}
                      </h2>
                      {p.excerpt && <p className="mt-4 font-sans text-[1rem] leading-relaxed text-grey">{p.excerpt}</p>}
                    </div>
                  </Link>
                </FadeUp>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
