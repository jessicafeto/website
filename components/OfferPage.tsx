import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/home/Footer";
import Invitation from "@/components/home/Invitation";
import { getContact, getHomepage } from "@/lib/cms";
import { FadeUp } from "@/components/home/Motion";
import type { Offer } from "@/lib/cms/types";

/**
 * The template shared by every service page (/branding, /websites, …), in
 * both locales. Content comes from Sanity → Services (incl. pricing); UI
 * strings come from the `offer` message namespace.
 */
export default async function OfferPage({ offer }: { offer: Offer }) {
  const t = await getTranslations("offer");
  const locale = await getLocale();
  const [contact, home] = await Promise.all([getContact(locale), getHomepage(locale)]);
  // The other services, exactly as the homepage lists them (Branding, Events,
  // Social media, Data & business strategy), minus the page we're on.
  const others = home.services.filter((s) => s.href !== `/${offer.slug}`);

  return (
    <>
      <SiteHeader />

      <main className="bg-white">
        {/* Hero — full-bleed image with the offer over it */}
        <section className="film-grain relative flex min-h-[88svh] items-center justify-center overflow-hidden">
          <Image
            src={offer.heroImage}
            alt={offer.heroAlt}
            fill
            priority
            sizes="100vw"
            className="scale-105 object-cover object-center blur-[3px]"
            style={offer.heroPos ? { objectPosition: offer.heroPos } : undefined}
          />
          <div className="absolute inset-0 bg-black/50" aria-hidden />
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-black/40"
            aria-hidden
          />

          <div className="wrap relative z-10 pt-[82px] text-center">
            <div className="mx-auto max-w-[52rem]">
              <FadeUp>
                <p className="eyebrow text-white/80">{offer.eyebrow}</p>
              </FadeUp>
              <FadeUp delay={0.1}>
                <h1 className="mx-auto mt-8 max-w-[20ch] font-serif text-white leading-[1.08] text-[clamp(2.4rem,5.5vw,4.25rem)]">
                  {offer.headline}
                </h1>
              </FadeUp>
              <FadeUp delay={0.22}>
                <p className="mx-auto mt-8 max-w-[46ch] font-sans text-[1.0625rem] leading-[1.85] text-white/85">
                  {offer.offer}
                </p>
              </FadeUp>
              <FadeUp delay={0.3}>
                <a
                  href="#enquire"
                  className="offer-hero-cta mt-10"
                >
                  {t("startProject")}
                </a>
              </FadeUp>
            </div>
          </div>
        </section>

        {/* In short — the offer in one considered paragraph */}
        <section className="border-y border-rule py-[clamp(4rem,10svh,7rem)]">
          <div className="wrap">
            <div className="mx-auto max-w-3xl">
              <FadeUp>
                <p className="eyebrow text-grey">
                  {t("whatIs", { name: offer.name })}
                </p>
              </FadeUp>
              <FadeUp delay={0.1}>
                <p className="mt-6 whitespace-pre-line font-sans font-light text-ink text-[clamp(1rem,1.6vw,1.25rem)] leading-[1.7]">
                  {offer.shift.body}
                </p>
              </FadeUp>
            </div>
          </div>
        </section>

        {/* Packages — a numbered index, read top to bottom (no public prices) */}
        <section className="wrap py-[clamp(5rem,12svh,8rem)]">
          <div className="mx-auto max-w-5xl">
            <FadeUp>
              <p className="eyebrow text-grey">{t("packages")}</p>
              <p className="mt-4 max-w-[46ch] font-sans text-[0.95rem] leading-[1.7] text-grey">
                {t("packagesIntro")}
              </p>
              <p className="mt-6 font-sans text-[0.85rem] text-ink">
                <span className="text-grey">{t("timeline")}:</span> {offer.cadence}
                <span className="mx-3 text-light" aria-hidden>
                  ·
                </span>
                <span className="text-grey">{t("booking")}:</span> {offer.booking}
              </p>
            </FadeUp>

            <ol className="mt-14">
              {offer.tiers.map((tier, i) => (
                <FadeUp
                  key={tier.name}
                  as="li"
                  delay={i * 0.06}
                  className="grid gap-6 border-t border-ink/80 py-10 md:grid-cols-[5.5rem_1fr_13rem] md:gap-10"
                >
                    <span className="eyebrow pt-2 text-oxblood">
                      No. {String(i + 1).padStart(2, "0")}
                    </span>

                    <div>
                      <h3 className="font-serif leading-none text-ink text-[clamp(2rem,3vw,2.6rem)]">
                        {tier.name}
                        {tier.featured && (
                          <span className="eyebrow ml-4 align-middle text-oxblood not-italic">
                            {t("mostChosen")}
                          </span>
                        )}
                      </h3>
                      <p className="mt-4 max-w-[52ch] font-sans text-[0.98rem] leading-[1.7] text-grey">
                        {tier.summary}
                      </p>
                      {tier.builds && (
                        <p className="mt-6 font-serif text-[1rem] text-ink">
                          {t("everythingIn", { builds: tier.builds })}
                        </p>
                      )}
                      <ul className="mt-4 grid gap-x-10 gap-y-2 sm:grid-cols-2">
                        {tier.scope.map((item) => (
                          <li
                            key={item}
                            className="flex gap-3 font-sans text-[0.92rem] leading-relaxed text-grey"
                          >
                            <span
                              className="mt-[0.7em] h-px w-3 flex-none bg-oxblood"
                              aria-hidden
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-col items-start gap-4 md:items-end md:text-right">
                      {/* Prices are not shown publicly; scope and cost are agreed in conversation. */}
                      <a
                        href="#enquire"
                        className="eyebrow text-oxblood transition-opacity duration-500 hover:opacity-60"
                      >
                        {t("enquireShort")}
                      </a>
                    </div>
                </FadeUp>
              ))}
            </ol>
          </div>
        </section>

        {/* What's inside */}
        <section className="border-t border-rule py-[clamp(5rem,12svh,8rem)]">
          <div className="wrap">
            <div className="mx-auto max-w-5xl">
              <FadeUp>
                <p className="eyebrow text-grey">{t("whatsInside")}</p>
              </FadeUp>
              <div className="mt-12 space-y-12">
                {offer.includes.map((group, i) => (
                  <FadeUp key={group.label} delay={i * 0.06}>
                    <div className="border-t border-rule pt-6">
                      <h2 className="font-serif font-light tracking-[-0.02em] text-[clamp(1.4rem,2vw,1.7rem)] text-ink">
                        {group.label}
                      </h2>
                      <ul className="mt-5 grid gap-x-16 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                        {group.items.map((item) => (
                          <li
                            key={item}
                            className="font-sans text-[1rem] leading-relaxed text-grey"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </FadeUp>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* A glimpse into selected work */}
        <section className="border-t border-rule bg-white py-[clamp(3rem,7svh,4.5rem)]">
          <div className="wrap">
            <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:justify-between sm:text-left">
              <p className="eyebrow text-grey">{t("glimpseLabel")}</p>
              <Link
                href="/work"
                className="hero-btn hero-btn--pill hero-btn--outline whitespace-nowrap"
                style={{ display: "inline-block" }}
              >
                {t("viewProjects")}
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ — open grid, question above answer */}
        <section className="border-t border-rule py-[clamp(5rem,12svh,8rem)]">
          <div className="wrap">
            <div className="mx-auto max-w-6xl">
              <FadeUp>
                <h2 className="max-w-[16ch] font-serif font-light tracking-[-0.03em] text-ink text-[clamp(2.2rem,4vw,3.4rem)] leading-[1]">
                  {t("faqHeading")}
                </h2>
              </FadeUp>
              <div className="mt-16 grid gap-x-16 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
                {offer.faqs.map((f, i) => (
                  <FadeUp key={f.q} delay={i * 0.05}>
                    <div>
                      <h3 className="font-sans text-[0.8rem] font-semibold uppercase leading-snug tracking-[0.14em] text-ink">
                        {f.q}
                      </h3>
                      <p className="mt-6 font-sans text-[0.95rem] leading-[1.75] text-grey">
                        {f.a}
                      </p>
                    </div>
                  </FadeUp>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Enquiry — the same contact section and form as the homepage */}
        <Invitation content={contact} id="enquire" engagement={offer.name} />

        {/* The other services, as on the homepage */}
        <section className="border-t border-rule py-[clamp(3.5rem,8svh,5rem)]">
          <div className="wrap">
            <p className="eyebrow mb-8 text-center text-grey">
              {t("otherEngagements")}
            </p>
            <div className="mx-auto grid max-w-3xl gap-px sm:grid-cols-2">
              {others.map((o) => (
                <Link
                  key={o.href}
                  href={o.href}
                  className="group flex items-center justify-between border border-rule px-8 py-7 transition-colors duration-500 hover:bg-paper"
                >
                  <span className="font-serif font-light tracking-[-0.02em] text-[1.35rem] text-ink">
                    {o.title}
                  </span>
                  <span className="eyebrow text-oxblood opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                    &rarr;
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
