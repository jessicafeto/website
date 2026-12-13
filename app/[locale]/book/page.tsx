import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/home/Footer";
import CalEmbed from "@/components/booking/CalEmbed";
import { Link } from "@/i18n/navigation";

export const metadata: Metadata = {
  title: "Book a discovery call",
  description:
    "Book a free 30-minute call with Jessica, noova’s founder. Talk through your idea, challenge or project and leave with clear next steps.",
  alternates: { canonical: "/book" },
  openGraph: {
    title: "Let’s talk about your next project.",
    description: "A free 30-minute discovery call with Jessica, founder of noova.",
    url: "/book",
    images: [{ url: "/api/og/book", width: 1200, height: 630, alt: "Book a discovery call with noova" }],
  },
  twitter: { card: "summary_large_image", images: ["/api/og/book"] },
};

const FACTS = [
  ["Length", "30 minutes, free"],
  ["With", "Jessica, founder of noova"],
  ["Where", "Google Meet (the link comes with your confirmation)"],
  ["What happens", "We listen, ask questions and suggest next steps"],
] as const;

export default function BookPage() {
  return (
    <>
      <SiteHeader />
      <main className="min-h-svh bg-white text-ink">
        <div className="mx-auto grid max-w-[1240px] gap-14 px-6 pb-24 pt-16 md:px-10 md:pt-[110px] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
          <section>
            <div className="font-ui text-[0.7rem] uppercase tracking-[0.24em] text-grey">Discovery call</div>
            <h1 className="mt-5 text-[clamp(2.5rem,6vw,4rem)] font-light leading-[1.04] tracking-[-0.03em]">
              Let’s talk about your next project.
            </h1>
            <p className="mt-6 max-w-[520px] text-[1.05rem] leading-relaxed text-grey md:text-[1.125rem]">
              Have an idea, a challenge or a project in mind? Book an introductory conversation with our founder and let’s explore how noova can help.
            </p>
            <dl className="mt-12 space-y-5">
              {FACTS.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[120px_1fr] gap-4">
                  <dt className="pt-[0.2em] font-ui text-[0.65rem] uppercase tracking-[0.2em] text-grey">{k}</dt>
                  <dd className="m-0 text-[1rem] leading-relaxed">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-12 text-[0.95rem] text-grey">
              Prefer to write?{" "}
              <Link href="/#contact" className="underline underline-offset-4">
                <span className="text-ink">Send an enquiry</span>
              </Link>{" "}
              instead.
            </p>
          </section>

          <section aria-labelledby="choose-time">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="choose-time" className="font-ui text-[0.7rem] uppercase tracking-[0.22em] text-ink">
                01 · Choose a time
              </h2>
              <span className="font-ui text-[0.65rem] uppercase tracking-[0.2em] text-grey">Live from Jessica’s calendar</span>
            </div>
            <div className="mt-6">
              <CalEmbed />
            </div>
            <p className="mt-6 font-ui text-[0.75rem] leading-relaxed text-grey">
              Booking is handled by Cal.com for noova. Your details are used only to prepare for your call: no marketing unless you ask.{" "}
              <Link href="/privacy" className="underline underline-offset-2">
                Privacy Policy
              </Link>
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
