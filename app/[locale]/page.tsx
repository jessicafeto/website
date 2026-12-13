import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import SiteHeader from "@/components/SiteHeader";
import Hero from "@/components/Hero";
import Home from "@/components/home/Home";
import { getHomepage } from "@/lib/cms";
import { seoMetadata } from "@/lib/cms/metadata";
import { routing } from "@/i18n/routing";

/** Plain facts about the business for search engines (schema.org). */
const ORGANIZATION = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "noova",
  legalName: "NOOVA Data LTD",
  url: "https://noovadata.com",
  logo: "https://noovadata.com/icon.png",
  description: "A creative and data studio for brand, digital and data.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "167–169 Great Portland Street, 5th Floor",
    addressLocality: "London",
    postalCode: "W1W 5PF",
    addressCountry: "GB",
  },
};

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const home = await getHomepage(locale);
  // Falls back to the defaults in Website settings (see the locale layout).
  return seoMetadata(home.seo, { absoluteTitle: true, locale, canonical: locale === routing.defaultLocale ? "/" : `/${locale}` });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const home = await getHomepage(locale);

  return (
    <>
      <span id="top" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION) }} />
      <SiteHeader />
      <Hero content={home.hero} />

      <Home content={home} />
    </>
  );
}
