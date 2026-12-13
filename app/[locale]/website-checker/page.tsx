import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/home/Footer";
import CheckerApp from "@/components/checker/CheckerApp";

export const metadata: Metadata = {
  title: "Free Website Performance Checker",
  description:
    "Check your website’s speed, search visibility, accessibility and technical health in about a minute. Real Google data, plain-English fixes, no sign-up.",
  alternates: { canonical: "/website-checker" },
  openGraph: {
    title: "How well is your website really working?",
    description: "A free, honest first read of your website’s speed, search visibility, accessibility and technical health.",
    url: "/website-checker",
    images: [{ url: "/api/og/checker", width: 1200, height: 630, alt: "noova Website Performance Checker" }],
  },
  twitter: { card: "summary_large_image", images: ["/api/og/checker"] },
};

export default function WebsiteCheckerPage() {
  return (
    <>
      <SiteHeader />
      <main className="min-h-svh bg-white text-ink">
        <CheckerApp />
      </main>
      <Footer />
    </>
  );
}
