import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/home/Footer";
import { FadeUp } from "@/components/home/Motion";
import ArticleBody from "@/components/insights/ArticleBody";
import { getPost, getPostParams } from "@/lib/cms";
import { seoMetadata } from "@/lib/cms/metadata";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  return (await getPostParams()).filter((p) => p.locale === params.locale).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPost(locale, slug);
  if (!post) return {};
  return seoMetadata(
    { ...post.seo, image: post.seo?.image ?? post.image },
    {
      title: post.title,
      description: post.excerpt,
      canonical: locale === "en" ? `/insights/${slug}` : `/${locale}/insights/${slug}`,
      locale,
    },
  );
}

export default async function ArticlePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const post = await getPost(locale, slug);
  if (!post) notFound();
  const date = new Intl.DateTimeFormat(locale === "sq" ? "sq-AL" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <SiteHeader />
      <main className="bg-white">
        <article>
          <header className="wrap pt-[calc(82px+clamp(3.5rem,10vh,7rem))] pb-[clamp(3rem,7vh,5rem)]">
            <div className="mx-auto max-w-[46rem] text-center">
              <FadeUp>
                <p className="eyebrow text-oxblood">
                  {post.publishedAt ? date.format(new Date(post.publishedAt)) : ""}
                  {post.author ? ` · ${post.author}` : ""}
                </p>
              </FadeUp>
              <FadeUp delay={0.1}>
                <h1 className="mt-8 font-serif italic text-ink leading-[1.08] text-[clamp(2.4rem,5vw,4rem)]">{post.title}</h1>
              </FadeUp>
              {post.excerpt && (
                <FadeUp delay={0.22}>
                  <p className="mx-auto mt-10 max-w-[46ch] font-sans text-[1.0625rem] leading-[1.85] text-grey">{post.excerpt}</p>
                </FadeUp>
              )}
            </div>
          </header>

          {post.image && (
            <div className="mx-auto w-full max-w-[1100px] px-[clamp(1.25rem,5vw,5rem)]">
              <Image
                src={post.image.src}
                alt={post.image.alt ?? ""}
                width={post.image.w}
                height={post.image.h}
                priority
                sizes="(max-width:1100px) 100vw, 1100px"
                className="h-auto w-full"
              />
            </div>
          )}

          <div className="wrap pb-[clamp(5rem,12vh,9rem)] pt-[clamp(2rem,6vh,4rem)]">
            <div className="mx-auto max-w-[46rem]">
              <ArticleBody value={post.body} />
              <div className="mt-16 border-t border-rule pt-10 text-center">
                <Link href="/insights" className="eyebrow text-oxblood transition-opacity duration-500 hover:opacity-60">
                  {locale === "sq" ? "← Të gjithë artikujt" : "← All insights"}
                </Link>
              </div>
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
