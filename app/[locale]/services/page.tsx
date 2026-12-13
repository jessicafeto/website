import type { Metadata } from "next";
import { BookCallBand } from "@/components/booking/BookCall";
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

/** The row's id: the part after "/services#" when the service has no page of its own, else from the title. */
function anchor(href: string, title: string) {
  if (href.startsWith("/services#")) return href.slice("/services#".length);
  return title.toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Services that link back into this page have no page of their own. */
const hasOwnPage = (href: string) => !href.startsWith("/services");

/**
 * Services, in the homepage's language: the word "Services" set very large
 * and centred (like "Portfolio"), one short line under each side, then the
 * six numbered services as alternating rows (photo left, then right): a rounded label
 * bar with the name and number, a one-line description, what's included, how it's
 * measured, and a pill button to the service's own page (or to contact), and a softly rounded photo (or a quiet placeholder until
 * one is added). It closes with the "Work with us." invitation.
 * The pillars are the homepage's (Sanity → Homepage → Introduction & pillars),
 * so they're edited once.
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
        {/* Title */}
        <section className="wrap pt-[calc(82px+clamp(3rem,9svh,6rem))] pb-[clamp(3rem,8svh,5rem)]">
          <FadeUp>
            <h1 className="text-center font-serif font-normal leading-[0.85] tracking-[-0.05em] text-ink text-[clamp(4rem,21vw,19rem)]">
              {t("title")}
            </h1>
          </FadeUp>
          <FadeUp delay={0.1}>
            <div className="mt-[clamp(1.5rem,4svh,2.5rem)] grid gap-4 md:grid-cols-12">
              <p className="font-sans text-[0.98rem] leading-[1.7] text-grey md:col-span-4">{intro.text}</p>
              <p className="font-sans text-[0.98rem] leading-[1.7] text-grey md:col-span-4 md:col-start-9">{t("introB")}</p>
            </div>
          </FadeUp>
        </section>

        {/* The pillars */}
        <section className="wrap pb-[clamp(5rem,12svh,8rem)]">
          <ol className="grid gap-y-[clamp(4rem,10svh,7rem)]">
            {services.map((s, i) => {
              const flip = i % 2 === 1;
              return (
                <li key={s.no} id={anchor(s.href, s.title)} className="scroll-mt-28">
                  <FadeUp className="grid gap-8 md:grid-cols-12 md:items-center md:gap-10">
                    <div className={`md:col-span-5 ${flip ? "md:order-2 md:col-start-8" : ""}`}>
                      {/* Label bar */}
                      <div className="flex min-h-[3rem] items-center justify-between gap-4 rounded-[1.6rem] border border-ink/70 px-5 py-2.5">
                        <h2 className="font-serif leading-[1.15] text-ink text-[clamp(1.2rem,1.6vw,1.5rem)]">{s.title}</h2>
                        <span className="eyebrow text-grey">{s.no}</span>
                      </div>
                      {s.description && (
                        <p className="mt-6 max-w-[34rem] font-sans text-[1.02rem] leading-[1.8] text-ink">{s.description}</p>
                      )}
                      {s.deliverables.length > 0 && (
                        <>
                          <p className="eyebrow mt-7 text-grey">{t("includedLabel")}</p>
                          <ul className="mt-3 max-w-[34rem] divide-y divide-rule border-y border-rule">
                            {s.deliverables.map((d) => (
                              <li key={d} className="py-2.5 font-sans text-[0.98rem] leading-[1.5] text-ink">
                                {d}
                              </li>
                            ))}
                          </ul>
                        </>
                      )}
                      {s.measure && (
                        <p className="mt-5 max-w-[34rem] font-sans text-[0.95rem] leading-[1.7] text-grey">
                          <span className="eyebrow mr-2 text-grey">{t("measureLabel")}</span>
                          {s.measure}
                        </p>
                      )}
                      {hasOwnPage(s.href) ? (
                        <Link
                          href={s.href}
                          className="hero-btn hero-btn--pill hero-btn--outline mt-8 whitespace-nowrap"
                          style={{ display: "inline-block" }}
                        >
                          {t("more")} {s.title.toLowerCase()} →
                        </Link>
                      ) : (
                        <a
                          href="/#contact"
                          className="hero-btn hero-btn--pill hero-btn--outline mt-8 whitespace-nowrap"
                          style={{ display: "inline-block" }}
                        >
                          {t("discuss")} →
                        </a>
                      )}
                    </div>

                    <div
                      className={`relative aspect-[3/2] overflow-hidden rounded-[0.75rem] md:col-span-7 ${
                        flip ? "md:order-1 md:col-start-1" : ""
                      }`}
                    >
                      {s.image.src ? (
                        <Image
                          src={s.image.src}
                          alt={s.image.alt || s.title}
                          fill
                          sizes="(min-width: 768px) 58vw, 100vw"
                          className="object-cover"
                          style={s.image.pos ? { objectPosition: s.image.pos } : undefined}
                        />
                      ) : (
                        /* No photo yet (add one in Sanity): the same quiet panel as the homepage */
                        <div aria-hidden className="absolute inset-0 flex items-end bg-white ring-1 ring-inset ring-rule p-6">
                          <span className="font-serif font-light leading-none tracking-[-0.04em] text-[#d3cabb] text-[clamp(4rem,7vw,6.5rem)]">
                            {s.no}
                          </span>
                        </div>
                      )}
                    </div>
                  </FadeUp>
                </li>
              );
            })}
          </ol>
        </section>

        <BookCallBand source="services" />

        {/* Closing invitation */}
        <section className="border-t border-rule">
          <div className="wrap flex flex-col items-center gap-8 py-[clamp(4.5rem,11svh,7rem)] text-center">
            <h2 className="font-serif font-light leading-[0.95] tracking-[-0.03em] text-ink text-[clamp(2.8rem,5vw,4.6rem)]">
              {t("ctaHeading")}
            </h2>
            <p className="max-w-[30rem] font-sans text-[1.02rem] leading-[1.75] text-grey">{t("ctaLead")}</p>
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
