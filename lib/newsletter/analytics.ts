/**
 * Newsletter pop-up events. Like the audit's events (lib/audit/analytics.ts)
 * they go only to the site's existing analytics: window.dataLayer (GTM) and
 * gtag (GA4), which ConsentScripts loads only after analytics consent. Without
 * consent nothing leaves the browser.
 *
 * Never put the email address or any other personal detail in params.
 *
 * Conversion rate in GA4 = newsletter_subscribe_success / newsletter_popup_view.
 * Traffic source and device category come with every GA4 event already;
 * `device` here is the layout the visitor saw (sheet on mobile, card otherwise).
 */
export type NewsletterEvent =
  | "newsletter_popup_view"
  | "newsletter_popup_dismiss"
  | "newsletter_form_submit"
  | "newsletter_subscribe_success"
  | "newsletter_subscribe_error";

type Params = Record<string, string | number | boolean | undefined>;

export function trackNewsletter(event: NewsletterEvent, params: Params = {}) {
  if (typeof window === "undefined") return;
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...params });
    window.gtag?.("event", event, params);
  } catch {
    // Analytics must never break the sign-up.
  }
}
