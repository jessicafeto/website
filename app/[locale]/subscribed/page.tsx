import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/home/Footer";
import BrandName from "@/components/BrandName";

/**
 * Where the confirmation link in the double opt-in email lands, once Brevo has
 * added the contact to the marketing list (redirectionUrl in
 * app/api/subscribe/route.ts). Not indexed.
 */
export const metadata: Metadata = {
  title: "You’re on the list",
  robots: { index: false, follow: false },
};

export default async function SubscribedPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <SiteHeader />
      <main className="bg-white">
        <div className="wrap flex min-h-[78svh] flex-col items-center justify-center pb-24 pt-[calc(82px+4rem)] text-center">
          <img src="/brand/monogram-ink.png" alt="" className="h-10 w-14 object-contain" />
          <h1 className="mt-8 text-[clamp(2.25rem,5vw,3.5rem)] font-light leading-[1.08] tracking-[-0.02em] text-ink">
            You’re on the list.
          </h1>
          <p className="mt-4 max-w-[36ch] text-[1.0625rem] leading-[1.7] text-grey">
            Thanks for joining us. Keep an eye on your inbox.
          </p>
          <Link
            href="/"
            className="mt-10 inline-flex h-12 items-center rounded-full bg-ink px-7 text-[0.75rem] uppercase tracking-[0.2em] text-white transition-opacity duration-300 hover:opacity-90"
          >
            {/* Colour on a span: the global `a { color: inherit }` rule beats utilities on <a>. */}
            <span className="text-white">
              Back to&nbsp;<BrandName text="noova" />
            </span>
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
