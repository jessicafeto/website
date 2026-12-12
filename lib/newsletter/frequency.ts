/**
 * When the newsletter pop-up may appear. Stored on the visitor's device:
 *
 *   localStorage   noova-newsletter        {"status":"dismissed"|"subscribed","at":<ms>}
 *   sessionStorage noova-newsletter-shown  "1" once it has appeared this visit
 *   sessionStorage noova-landing           the first page's UTM tags + referrer host
 *
 * No email address or other personal detail is ever stored here; the sign-up
 * itself goes to Brevo through /api/subscribe. Listed in the Cookie Policy.
 */
const KEY = "noova-newsletter";
const SHOWN = "noova-newsletter-shown";
const LANDING = "noova-landing";
export const SNOOZE_DAYS = 7;

type Stored = { status: "dismissed" | "subscribed"; at: number };

function read(): Stored | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as Stored | null;
    return v && (v.status === "dismissed" || v.status === "subscribed") ? v : null;
  } catch {
    return null;
  }
}

/** True if the pop-up may open now. */
export function mayShow(): boolean {
  try {
    if (sessionStorage.getItem(SHOWN)) return false;
  } catch {
    return false; // storage blocked: never risk showing it on every page
  }
  const s = read();
  if (!s) return true;
  if (s.status === "subscribed") return false;
  return Date.now() - s.at > SNOOZE_DAYS * 24 * 60 * 60 * 1000;
}

export function markShown() {
  try {
    sessionStorage.setItem(SHOWN, "1");
  } catch {}
}

export function remember(status: Stored["status"]) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ status, at: Date.now() }));
  } catch {}
}

export type Landing = {
  utm: { source: string; medium: string; campaign: string; content: string };
  referrer: string;
};

/** Keep the first page's UTM tags and referrer host for this visit. */
export function captureLanding(): Landing {
  try {
    const saved = sessionStorage.getItem(LANDING);
    if (saved) return JSON.parse(saved) as Landing;
  } catch {}
  const q = new URLSearchParams(window.location.search);
  let referrer = "";
  try {
    const host = document.referrer ? new URL(document.referrer).hostname : "";
    if (host && host !== window.location.hostname) referrer = host;
  } catch {}
  const landing: Landing = {
    utm: {
      source: q.get("utm_source") ?? "",
      medium: q.get("utm_medium") ?? "",
      campaign: q.get("utm_campaign") ?? "",
      content: q.get("utm_content") ?? "",
    },
    referrer,
  };
  try {
    sessionStorage.setItem(LANDING, JSON.stringify(landing));
  } catch {}
  return landing;
}
