import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/home/Footer";
import { FadeUp } from "@/components/home/Motion";
import { getEvents } from "@/lib/cms";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "eventsIndex" });
  return {
    title: t("metaTitle"),
    description: t("metaDesc"),
    alternates: { canonical: locale === "en" ? "/events" : `/${locale}/events` },
  };
}

/**
 * Events: every event in Sanity → Events, newest first. Same language as the
 * Work page: one large word, two short lines, then each event under a hairline
 * label bar (name left, date right) with its facts beside the description.
 */
export default async function EventsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("eventsIndex");
  const events = await getEvents(locale);

  return (
    <>
      <SiteHeader />

      <main className="bg-white">
        <section className="wrap pt-[calc(82px+clamp(3rem,9svh,6rem))] pb-[clamp(3rem,8svh,5.5rem)]">
          <FadeUp>
            <p className="eyebrow text-oxblood">{t("eyebrow")}</p>
          </FadeUp>
          <h1 className="mt-6 font-serif text-ink leading-[0.9] tracking-[-0.02em] text-[clamp(4.5rem,17vw,14rem)]">
            {t("title")}
          </h1>
          <div className="mt-[clamp(2rem,5svh,3.5rem)] grid gap-6 border-t border-rule pt-6 md:grid-cols-12">
            <p className="font-sans text-[1rem] leading-[1.75] text-ink md:col-span-5">{t("introA")}</p>
            <p className="font-sans text-[1rem] leading-[1.75] text-grey md:col-span-5 md:col-start-8">{t("introB")}</p>
          </div>
        </section>

        <section className="wrap pb-[clamp(5rem,12svh,8rem)]">
          <ol className="grid gap-y-[clamp(3.5rem,9svh,6rem)]">
            {events.map((e) => {
              const facts = [
                { label: t("client"), value: e.client },
                { label: t("location"), value: e.location },
                { label: t("format"), value: e.format },
              ].filter((f): f is { label: string; value: string } => Boolean(f.value));
              return (
                <li key={e.id}>
                  {/* Label bar */}
                  <div className="flex flex-col items-start gap-1 rounded-[1.5rem] border border-ink/70 px-[clamp(1.1rem,2vw,1.6rem)] py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:rounded-[2rem]">
                    <h2 className="min-w-0 font-serif leading-[1.15] text-ink text-[clamp(1.2rem,2vw,1.75rem)]">
                      {e.title}
                    </h2>
                    <p className="eyebrow shrink-0 text-ink sm:text-right">{e.date}</p>
                  </div>

                  {e.image?.src && (
                    <div className="relative mt-3 aspect-[16/9] overflow-hidden bg-limestone">
                      <Image
                        src={e.image.src}
                        alt={e.image.alt || e.title}
                        fill
                        sizes="100vw"
                        className="object-cover"
                        style={e.image.pos ? { objectPosition: e.image.pos } : undefined}
                      />
                    </div>
                  )}

                  <div className="mt-6 grid gap-8 md:grid-cols-12">
                    {facts.length > 0 && (
                      <dl className="border-t border-ink/70 md:col-span-5">
                        {facts.map((f) => (
                          <div key={f.label} className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-rule py-3">
                            <dt className="eyebrow pt-[3px] text-grey">{f.label}</dt>
                            <dd className="font-sans text-[0.95rem] leading-[1.6] text-ink">{f.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    <div className="md:col-span-6 md:col-start-7">
                      {e.description && (
                        <p className="font-sans text-[1.02rem] leading-[1.8] text-grey">{e.description}</p>
                      )}
                      {e.role.length > 0 && (
                        <div className="mt-6">
                          <p className="eyebrow text-grey">{t("role")}</p>
                          <p className="mt-2 font-sans text-[0.95rem] leading-[1.7] text-ink">{e.role.join(" · ")}</p>
                        </div>
                      )}
                      {e.projectSlug && (
                        <Link
                          href={`/work/${e.projectSlug}`}
                          className="eyebrow mt-6 inline-block text-ink underline decoration-rule underline-offset-[6px] transition-colors duration-300 hover:decoration-ink"
                        >
                          {t("seeProject")} →
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="wrap border-t border-rule py-[clamp(3rem,7svh,4.5rem)]">
          <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:justify-between sm:text-left">
            <p className="font-sans text-[1.1rem] text-ink">{t("ctaLead")}</p>
            <Link
              href="/#contact"
              className="eyebrow inline-block border border-ink px-8 py-4 text-ink transition-colors duration-500 hover:bg-ink hover:text-white"
            >
              {t("cta")} ↗
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
