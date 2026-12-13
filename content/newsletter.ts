/**
 * Newsletter sign-up: copy and consent wording, shared by the pop-up
 * (components/newsletter/NewsletterPopup.tsx) and the server route
 * (app/api/subscribe/route.ts).
 *
 * CONSENT_TEXT is recorded on every contact exactly as written here, together
 * with CONSENT_VERSION. If you change the wording, bump the version, so each
 * contact's record shows which wording they agreed to.
 */
export const CONSENT_VERSION = "2026-12-v1";

export const CONSENT_TEXT =
  "Yes, I’d like to receive marketing emails from noova. I can unsubscribe at any time.";

export const NEWSLETTER_COPY = {
  eyebrow: "The list · Once a month",
  title: "A little more noova in your inbox.",
  body: "Insights, creative projects and ideas from our world of brand, digital and data. One considered email a month.",
  emailLabel: "Email address",
  emailPlaceholder: "you@studio.com",
  cta: "Join the list →",
  sending: "Joining…",
  privacyLead: "We’ll email you once to confirm. How we look after your data:",
  privacyLink: "Privacy Policy",
  sentTitle: "Almost there.",
  sentBodyBefore: "We’ve sent a confirmation link to",
  sentBodyAfter: "Click it and you’re on the list.",
  continue: "Continue browsing",
  close: "Close",
  errors: {
    emailMissing: "Please enter your email address.",
    emailInvalid: "That doesn’t look like an email address. Please check it.",
    consent: "Please tick the box so we can email you.",
    network:
      "Sorry, we couldn’t add you just now. Please try again in a moment.",
  },
} as const;

/** Same check in the browser and on the server. */
const EMAIL = /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[a-z]{2,}$/i;
/**
 * Tidy what a phone keyboard or AutoFill put in the box: invisible characters
 * (zero-width spaces, non-breaking spaces, direction marks) and stray spaces.
 */
export function cleanEmail(v: string): string {
  return v.replace(/[\u200B-\u200F\u2060\uFEFF\u00A0\s]/g, "");
}

export function isEmail(v: string): boolean {
  return v.length <= 254 && EMAIL.test(v.trim());
}
