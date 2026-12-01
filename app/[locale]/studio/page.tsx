import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/home/Footer";
import { FadeUp } from "@/components/home/Motion";
import { getAbout } from "@/lib/cms";
import { seoMetadata } from "@/lib/cms/metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const about = await getAbout(locale);
  return seoMetadata(about.seo, {
    title: about.headline,
    description: about.intro,
    canonical: locale === "en" ? "/studio" : `/${locale}/studio`,
    locale,
  });
}

/** The About page. Content: Sanity → About. */
export default async function StudioPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("studio");
  const about = await getAbout(locale);
  // Values (optional) read as further heading + paragraph sections, under a
  // small label in the page's eyebrow style.
  const sections = [
    ...about.sections.map((s) => ({ ...s, label: "" })),
    ...about.values.map((v, i) => ({ h: v.title, p: v.description, label: i === 0 ? about.valuesHeading : "" })),
  ];

  return (
    <>
      <SiteHeader />

      <main className="bg-white">
        {/* Opening */}
        <section className="wrap pt-[calc(82px+clamp(3.5rem,10vh,7rem))] pb-[clamp(3rem,7vh,5rem)]">
          <div className="mx-auto max-w-[46rem] text-center">
            <FadeUp>
              <p className="eyebrow text-oxblood">{about.eyebrow}</p>
            </FadeUp>
            <FadeUp delay={0.1}>
              <h1 className="mt-8 font-serif italic text-ink leading-[1.08] text-[clamp(2.4rem,5vw,4rem)]">
                {about.headline}
              </h1>
            </FadeUp>
            <FadeUp delay={0.22}>
              <p className="mx-auto mt-10 max-w-[46ch] font-sans text-[1.0625rem] leading-[1.85] text-grey">
                {about.intro}
              </p>
            </FadeUp>
          </div>
        </section>

        {/* Body */}
        <section className="wrap pb-[clamp(5rem,12vh,9rem)]">
          <div className="mx-auto max-w-[54rem] text-center">
            {sections.map((s, i) => (
              <FadeUp key={`${i}-${s.h}`}>
                {s.label && <p className="eyebrow mt-20 text-oxblood">{s.label}</p>}
                <h2
                  className={`font-sans font-bold tracking-[-0.01em] text-[clamp(1.4rem,2.3vw,1.9rem)] leading-tight text-ink ${
                    i === 0 ? "mt-4" : s.label ? "mt-8" : "mt-20"
                  }`}
                >
                  {s.h}
                </h2>
                <p className="mt-6 font-sans text-[1.0625rem] leading-[1.85] text-grey">
                  {s.p}
                </p>
              </FadeUp>
            ))}

            {about.images.map((im) => (
              <FadeUp key={im.src}>
                <div className="relative mt-20 overflow-hidden film-grain-soft">
                  <Image
                    src={im.src}
                    alt={im.alt ?? ""}
                    width={im.w}
                    height={im.h}
                    sizes="(max-width:864px) 100vw, 864px"
                    className="h-auto w-full"
                  />
                </div>
              </FadeUp>
            ))}

            <FadeUp>
              <div className="mt-16 flex flex-col items-center gap-4 border-t border-rule pt-12">
                {about.storyLink && (
                  <Link
                    href={about.storyLink.href}
                    className="eyebrow text-oxblood transition-opacity duration-500 hover:opacity-60"
                  >
                    {about.storyLink.label}
                  </Link>
                )}
                <a
                  href="/#contact"
                  className="eyebrow text-oxblood transition-opacity duration-500 hover:opacity-60"
                >
                  {t("contactCta")}
                </a>
              </div>
            </FadeUp>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
