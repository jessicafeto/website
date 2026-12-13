/**
 * Website Performance Checker: page copy and the newsletter wording.
 * Shared by the page (components/checker) and the email route.
 *
 * CHECKER_NEWSLETTER_TEXT is recorded on the contact exactly as written. If
 * you change it, bump CHECKER_NEWSLETTER_VERSION.
 */
import type { Step } from "@/lib/checker/types";

export const CHECKER_NEWSLETTER_VERSION = "2026-12-v1";
export const CHECKER_NEWSLETTER_TEXT =
  "Also send me noova’s monthly email: insights, creative projects and ideas. I can unsubscribe at any time.";

export const WHAT_WE_CHECK = [
  { n: "01", title: "Performance", body: "Loading speed on mobile and desktop. Core Web Vitals: LCP, INP and CLS.", source: "Google PageSpeed Insights" },
  { n: "02", title: "Search visibility", body: "Titles, descriptions, headings, canonical tags, sitemap, robots.txt and structured data.", source: "Page scan + Lighthouse SEO" },
  { n: "03", title: "Accessibility", body: "Alt text, colour contrast, form labels, heading order and link names.", source: "Lighthouse accessibility audits" },
  { n: "04", title: "Technical health", body: "HTTPS, redirects, security headers and a sample of links for breakages.", source: "Server and link checks" },
  { n: "05", title: "User experience", body: "Mobile set-up, tap targets and a visible call to action. The rest needs a person.", source: "Automated signals + manual review" },
] as const;

export const OUTCOMES = [
  { eyebrow: "On screen", title: "Your summary, straight away", body: "Scores, what’s working, what to fix first. No sign-up." },
  { eyebrow: "By email, if you like", title: "The full report as a PDF", body: "Every finding with a recommended fix. Asking for it doesn’t sign you up to anything." },
  { eyebrow: "When you’re ready", title: "A conversation with Jessica", body: "Book a free discovery call to talk through your results." },
] as const;

export const STEPS: { id: Step; label: string }[] = [
  { id: "page", label: "Reading your homepage" },
  { id: "seo", label: "Search visibility" },
  { id: "security", label: "Security and redirects" },
  { id: "mobile", label: "Speed on mobile" },
  { id: "desktop", label: "Speed on desktop" },
  { id: "accessibility", label: "Accessibility" },
  { id: "links", label: "Checking a sample of links" },
];

export const DISCLAIMER =
  "This is an automated, preliminary assessment of one page, based on Google PageSpeed Insights, Lighthouse and noova’s own checks at the time shown. It is not a complete professional audit, results can vary between runs, and automated accessibility checks find only some WCAG issues. Areas marked “needs a person” have not been assessed.";

export const SCORE_NOTE =
  "Each score is Google Lighthouse’s own, from the mobile test (0–100). The overall score is their plain average. User experience has no score: the parts that matter most need a person to judge.";
