import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import SiteHeader from "@/components/SiteHeader";
import Hero from "@/components/Hero";
import Home from "@/components/home/Home";
import { getHomepage } from "@/lib/cms";
import { seoMetadata } from "@/lib/cms/metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const home = await getHomepage(locale);
  // Falls back to the defaults in Website settings (see the locale layout).
  return seoMetadata(home.seo, { absoluteTitle: true, locale });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const home = await getHomepage(locale);

  return (
    <>
      <span id="top" />
      <SiteHeader />
      <Hero content={home.hero} />

      {/* Sentinel: as this passes above the viewport, the header is revealed. */}
      <div id="hero-sentinel" aria-hidden />

      <Home content={home} />
    </>
  );
}
