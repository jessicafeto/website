/**
 * Checker and booking events, sent only to the site's existing analytics
 * (GTM dataLayer / GA4), which load only after analytics consent.
 * Never put an email address or other personal detail in params. The checked
 * site's hostname is fine: it's a public business website, not a person.
 */
export type GrowthEvent =
  | "checker_start"
  | "checker_complete"
  | "checker_error"
  | "checker_pdf_request"
  | "checker_pdf_sent"
  | "checker_book_click"
  | "book_cta_click"
  | "booking_page_view"
  | "booking_confirmed";

export function track(event: GrowthEvent, params: Record<string, string | number | boolean | undefined> = {}) {
  if (typeof window === "undefined") return;
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...params });
    window.gtag?.("event", event, params);
  } catch {
    // Analytics must never break the tool.
  }
}
