import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";
import { lato } from "../fonts";
import { routing, type Locale } from "@/i18n/routing";
import CookieConsent from "@/components/consent/CookieConsent";
import LanguagePopup from "@/components/LanguagePopup";
import NewsletterPopup from "@/components/newsletter/NewsletterPopup";
import { newsletterConfigured } from "@/lib/newsletter/brevo";
import { SiteSettingsProvider } from "@/components/SiteSettings";
import PreviewBar from "@/components/PreviewBar";
import { getSiteSettings } from "@/lib/cms";
import "../globals.css";

/** Pre-render a page for each locale at build time. */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Language-specific metadata, plus hreflang alternates for every locale. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  // Default title/description/sharing image — editable in Sanity → Website settings.
  const { seo } = await getSiteSettings(locale);

  // hreflang alternates derived from the active locale list (auto-updates
  // when a language is added or removed in i18n/routing.ts).
  const languages: Record<string, string> = { "x-default": "/" };
  for (const l of routing.locales) {
    languages[l] = l === routing.defaultLocale ? "/" : `/${l}`;
  }

  return {
    metadataBase: new URL("https://noovadata.com"),
    title: { default: seo.title, template: "%s · noova" },
    description: seo.description,
    alternates: { languages },
    openGraph: {
      title: seo.title,
      description: seo.shareDescription,
      images: seo.image
        ? [{ url: seo.image.src, width: seo.image.w, height: seo.image.h }]
        : [{ url: "/api/og/default", width: 1200, height: 630, alt: "noova — Creative direction, measured." }],
      type: "website",
      locale: locale === "sq" ? "sq_AL" : "en_GB",
      siteName: "noova",
    },
    twitter: { card: "summary_large_image" },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  // Reject unknown locales, and enable static rendering for known ones.
  if (!routing.locales.includes(locale as Locale)) notFound();
  setRequestLocale(locale);

  const [messages, settings, draft] = await Promise.all([
    getMessages(),
    getSiteSettings(locale),
    draftMode(),
  ]);

  return (
    <html lang={locale} className={lato.variable}>
      <body>
        <NextIntlClientProvider messages={messages}>
          <SiteSettingsProvider value={settings}>
            <LanguagePopup />
            <CookieConsent>
              {children}
              {/* Off until Brevo double opt-in is configured (always on in local dev, where sign-ups are only logged). */}
              <NewsletterPopup
                enabled={newsletterConfigured() || process.env.NODE_ENV !== "production"}
              />
            </CookieConsent>
          </SiteSettingsProvider>
        </NextIntlClientProvider>
        {/* Preview of unpublished changes — only ever active for signed-in editors. */}
        {draft.isEnabled && (
          <>
            <VisualEditing />
            <PreviewBar />
          </>
        )}
      </body>
    </html>
  );
}
