import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/home/Footer";
import { FadeUp } from "@/components/home/Motion";
import { getHomepage } from "@/lib/cms";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "servicesIndex" });
  return {
    title: t("metaTitle"),
    description: t("metaDesc"),
    alternates: { canonical: locale === "en" ? "/services" : `/${locale}/services` },
  };
}

/**
 * Services: the four pillars, each with its description and a link to its
 * own page. Same language as the Work and Events pages: one large word, two
 * short lines, then the pillars. The pillars are the same ones as on the
 * homepage (Sanity → Homepage → Introduction & pillars), so they're edited once.
 */
export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("servicesIndex");
  const { intro, services } = await getHomepage(locale);

  return (
    <>
      <SiteHeader />

      <main className="bg-white">
        <section className="wrap pt-[calc(82px+clamp(3rem,9vh,6rem))] pb-[clamp(3rem,8vh,5.5rem)]">
          <FadeUp>
            <p className="eyebrow text-oxblood">{t("eyebrow")}</p>
          </FadeUp>
          <h1 className="mt-6 font-serif font-light text-ink leading-[0.9] tracking-[-0.035em] text-[clamp(3.5rem,14vw,12rem)]">
            {t("title")}
          </h1>
          <div className="mt-[clamp(2rem,5vh,3.5rem)] grid gap-6 border-t border-rule pt-6 md:grid-cols-12">
            <p className="font-sans text-[1rem] leading-[1.75] text-ink md:col-span-5">{intro.text}</p>
            <p className="font-sans text-[1rem] leading-[1.75] text-grey md:col-span-5 md:col-start-8">{t("introB")}</p>
          </div>
        </section>

        <section className="wrap pb-[clamp(5rem,12vh,8rem)]">
          <ol className="grid gap-y-[clamp(3.5rem,9vh,6rem)]">
            {services.map((s) => (
              <li key={s.no}>
                <FadeUp className="grid gap-8 md:grid-cols-12 md:items-center">
                  <div className="md:col-span-5">
                    <span className="eyebrow text-oxblood">{s.no}</span>
                    <h2 className="mt-3 font-serif font-light leading-[1] tracking-[-0.025em] text-ink text-[clamp(2.2rem,4vw,3.4rem)]">
                      {s.title}
                    </h2>
                    {s.description && (
                      <p className="mt-5 max-w-[34rem] font-sans text-[1.02rem] leading-[1.8] text-grey">{s.description}</p>
                    )}
                    <Link
                      href={s.href}
                      className="hero-btn hero-btn--pill hero-btn--outline mt-8 whitespace-nowrap"
                      style={{ display: "inline-block" }}
                    >
                      {t("more")} {s.title.toLowerCase()} →
                    </Link>
                  </div>

                  <div className="relative aspect-[3/2] overflow-hidden rounded-[0.75rem] md:col-span-6 md:col-start-7">
                    {s.image.src ? (
                      <Image
                        src={s.image.src}
                        alt={s.image.alt || s.title}
                        fill
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="object-cover"
                        style={s.image.pos ? { objectPosition: s.image.pos } : undefined}
                      />
                    ) : (
                      /* No photo yet (add one in Sanity): the same quiet panel as the homepage */
                      <div aria-hidden className="absolute inset-0 flex items-end bg-[linear-gradient(160deg,#f4f0e9,#e9e2d6)] p-6">
                        <span className="font-serif font-light leading-none tracking-[-0.04em] text-[#d3cabb] text-[clamp(4rem,7vw,6.5rem)]">
                          {s.no}
                        </span>
                      </div>
                    )}
                  </div>
                </FadeUp>
              </li>
            ))}
          </ol>
        </section>

        <section className="wrap border-t border-rule py-[clamp(3rem,7vh,4.5rem)]">
          <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:justify-between sm:text-left">
            <p className="font-sans text-[1.1rem] text-ink">{t("ctaLead")}</p>
            <Link
              href="/#contact"
              className="hero-btn hero-btn--pill hero-btn--oxblood whitespace-nowrap"
              style={{ display: "inline-block" }}
            >
              {t("cta")}
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
