import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import OfferPage from "@/components/OfferPage";
import { getService, getServiceSlugs } from "@/lib/cms";
import { seoMetadata } from "@/lib/cms/metadata";

/**
 * Every service page (/branding, /websites, /marketing, /automation, and any
 * service added later in Sanity → Services). Fixed pages such as /studio or
 * /story take priority over this route, so they can never be shadowed.
 */
type Props = { params: Promise<{ locale: string; service: string }> };

/** Pre-render the services that exist at build time; new ones render on first visit. */
export async function generateStaticParams() {
  return (await getServiceSlugs()).map((service) => ({ service }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, service } = await params;
  const found = await getService(locale, service);
  if (!found) return {};
  const { offer } = found;
  return seoMetadata(offer.seo, {
    title: offer.name,
    description: offer.offer,
    canonical: locale === "en" ? `/${service}` : `/${locale}/${service}`,
    locale,
  });
}

export default async function ServicePage({ params }: Props) {
  const { locale, service } = await params;
  setRequestLocale(locale);
  const found = await getService(locale, service);
  if (!found) notFound();
  return <OfferPage offer={found.offer} others={found.others} />;
}
