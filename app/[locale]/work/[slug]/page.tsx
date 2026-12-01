import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import CaseStudyPage from "@/components/CaseStudyPage";
import { getProject, getProjectSlugs } from "@/lib/cms";
import { seoMetadata } from "@/lib/cms/metadata";

type Props = { params: Promise<{ locale: string; slug: string }> };

/**
 * Projects published in Sanity → Portfolio. Those that exist at build time are
 * pre-rendered; a project added later renders on its first visit (and is then
 * cached). Unknown slugs are a 404.
 */
export async function generateStaticParams() {
  return (await getProjectSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const found = await getProject(locale, slug);
  if (!found) return {};
  const { cs } = found;
  return seoMetadata(cs.seo, {
    title: `${cs.name} — Work`,
    description: `${cs.category}. ${cs.overviewHeading}`,
    canonical: locale === "en" ? `/work/${slug}` : `/${locale}/work/${slug}`,
    locale,
  });
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const found = await getProject(locale, slug);
  if (!found) notFound();
  return <CaseStudyPage cs={found.cs} next={found.next} />;
}
