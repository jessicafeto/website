import { NextResponse } from "next/server";
import { CONSENT_TEXT, CONSENT_VERSION, cleanEmail, cleanName, isEmail } from "@/content/newsletter";
import { str, tooMany, dropBlanks } from "@/lib/audit/lead";
import type { BrevoAttributes } from "@/lib/audit/brevo";
import {
  findContact,
  newsletterConfigured,
  sendWelcome,
  subscribeContact,
} from "@/lib/newsletter/brevo";

/**
 * POST /api/subscribe — the newsletter pop-up's sign-up.
 *
 * 1. Rejects oversized bodies and bursts from one IP; silently drops bots
 *    (honeypot field filled, or the form sent faster than a person could).
 * 2. Validates the email and requires the marketing box to be ticked. The
 *    consent wording recorded is the server's own copy, never the browser's.
 * 3. Already on the marketing list → nothing is sent, same answer as a new
 *    sign-up, so the form never reveals who is subscribed.
 *    Otherwise → the contact joins the marketing list straight away (single
 *    opt-in, consent recorded on the contact) and Brevo sends the welcome
 *    email, greeting them by first name.
 *
 * Personal details are never logged.
 */
export const runtime = "nodejs";

const UTM_KEYS = ["source", "medium", "campaign", "content"] as const;
const MIN_FILL_MS = 1500;

const fail = (status: number, error: string, field?: string) =>
  NextResponse.json({ ok: false, error, field }, { status });
const done = () => NextResponse.json({ ok: true });

export async function POST(req: Request) {
  if (Number(req.headers.get("content-length") ?? 0) > 4_000)
    return fail(413, "Submission too large.");
  if (tooMany(req, 6))
    return fail(
      429,
      "Too many attempts. Please wait a few minutes and try again."
    );

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail(400, "Invalid submission.");
  }

  // Bots: pretend it worked, store and send nothing.
  const elapsed = Number(body.elapsedMs);
  if (str(body.company_url, 200) || !Number.isFinite(elapsed) || elapsed < MIN_FILL_MS)
    return done();

  const email = cleanEmail(str(body.email, 254)).toLowerCase();
  const firstName = cleanName(str(body.firstName, 80));
  if (!isEmail(email))
    return fail(422, "Please enter a valid email address.", "email");
  if (body.consent !== true)
    return fail(422, "Please tick the box so we can email you.", "consent");

  const page = str(body.page, 200);
  const path = page.startsWith("/") ? page : "/";
  const utmIn = (body.utm ?? {}) as Record<string, unknown>;
  const utm = Object.fromEntries(
    UTM_KEYS.map((k) => [k, str(utmIn[k], 100)])
  ) as Record<(typeof UTM_KEYS)[number], string>;
  const referrer = str(body.referrer, 100);

  const origin = process.env.AUDIT_BASE_URL || new URL(req.url).origin;
  const now = new Date();

  if (!newsletterConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[newsletter] (dev) Brevo not configured — would subscribe and send the welcome", {
        path,
        utm,
        referrer,
      });
      return done();
    }
    console.error("[newsletter] Brevo is not configured");
    return fail(503, "Sign-ups are paused just now. Please try again later.");
  }

  const lookup = await findContact(email);
  if (!lookup.ok) {
    console.error(`[newsletter] ${lookup.error}`);
    return fail(502, "Sorry, we couldn’t add you just now. Please try again in a moment.");
  }
  const existing = lookup.contact;
  if (existing.found && existing.onMarketingList && !existing.unsubscribed)
    return done();

  const attributes: BrevoAttributes = {
    MARKETING_CONSENT: true,
    MARKETING_CONSENT_AT: now.toISOString(),
    MARKETING_CONSENT_SOURCE: `Newsletter pop-up (${origin}${path}), single opt-in, wording ${CONSENT_VERSION}: "${CONSENT_TEXT}"`,
    FIRSTNAME: firstName,
  };
  // First touch only: an existing contact (for example from the audit) keeps
  // the source they first came from.
  if (!existing.found) {
    const source = utm.source || referrer;
    Object.assign(attributes, {
      LEAD_SOURCE: source
        ? `${source} – Newsletter pop-up`
        : "Website – Newsletter pop-up",
      CAMPAIGN_ID: utm.campaign || "newsletter_popup",
      UTM_SOURCE: utm.source,
      UTM_MEDIUM: utm.medium,
      UTM_CAMPAIGN: utm.campaign,
      UTM_CONTENT: utm.content,
    });
  }
  dropBlanks(attributes);

  const added = await subscribeContact(email, attributes);
  if (!added.ok) {
    console.error(`[newsletter] ${added.error}`);
    return fail(502, "Sorry, we couldn’t add you just now. Please try again in a moment.");
  }
  // They're on the list now; a failed welcome email shouldn't undo that.
  const welcome = await sendWelcome(email, firstName);
  if (!welcome.ok) console.error(`[newsletter] ${welcome.error}`);
  return done();
}
