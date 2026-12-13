import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { renderToBuffer } from "@react-pdf/renderer";
import { CHECKER_NEWSLETTER_TEXT, CHECKER_NEWSLETTER_VERSION } from "@/content/checker";
import { isEmail } from "@/content/newsletter";
import { dropBlanks, str, tooMany } from "@/lib/audit/lead";
import { resendConfigured } from "@/lib/audit/email";
import type { BrevoAttributes } from "@/lib/audit/brevo";
import { findContact, newsletterConfigured, sendWelcome, subscribeContact } from "@/lib/newsletter/brevo";
import { verifyReport } from "@/lib/checker/sign";
import { CheckerReportDocument } from "@/lib/checker/report-pdf";
import { sendCheckerNotification, sendCheckerReport } from "@/lib/checker/email";

/**
 * POST /api/checker/email — "Email me the full report".
 *
 * 1. Size and burst limits; bots (honeypot / too fast) get a fake success.
 * 2. The report must carry our server's signature (and be under a day old),
 *    so nobody can make us email a doctored report.
 * 3. Renders the PDF and emails it once via Resend.
 * 4. Saves the contact in Brevo on the "Website checker" list (not a
 *    marketing list) so Jessica can follow up on the request.
 * 5. Only if the separate, unticked newsletter box was ticked: the
 *    contact joins the marketing list (consent recorded) and gets the
 *    newsletter welcome email.
 *
 * Env: RESEND_API_KEY, AUDIT_EMAIL_FROM, BREVO_API_KEY, BREVO_LIST_CHECKER
 * (optional: skip saving if unset), AUDIT_NOTIFY_TO (optional).
 */
export const runtime = "nodejs";
export const maxDuration = 30;

const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });
const done = () => NextResponse.json({ ok: true });

async function saveContact(email: string, attributes: BrevoAttributes) {
  const list = Number(process.env.BREVO_LIST_CHECKER);
  if (!process.env.BREVO_API_KEY || !list) return { ok: false as const, error: "BREVO_LIST_CHECKER not set" };
  const res = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ email, attributes, listIds: [list], updateEnabled: true }),
    signal: AbortSignal.timeout(8000),
  }).catch((e: Error) => ({ ok: false, status: 0, text: async () => e.message }) as const);
  return res.ok ? { ok: true as const } : { ok: false as const, error: `Brevo ${res.status}: ${(await res.text()).slice(0, 200)}` };
}

export async function POST(req: Request) {
  if (Number(req.headers.get("content-length") ?? 0) > 120_000) return fail(413, "That request was too large.");
  if (tooMany(req, 4)) return fail(429, "Too many requests. Please wait a few minutes and try again.");

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail(400, "Invalid request.");
  }
  const elapsed = Number(body.elapsedMs);
  if (str(body.company_url, 200) || !Number.isFinite(elapsed) || elapsed < 1500) return done();

  const email = str(body.email, 254).toLowerCase();
  if (!isEmail(email)) return fail(422, "Please enter a valid email address, like you@yourbusiness.com.");
  if (!verifyReport(body.report, body.signed))
    return fail(422, "This report has expired. Please run the check again and we’ll send the new one.");
  const report = body.report;
  const newsletter = body.newsletter === true;

  if (!resendConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[checker] (dev) would email the PDF for ${report.host}; newsletter=${newsletter}`);
      return done();
    }
    console.error("[checker] Resend is not configured");
    return fail(503, "Emailing reports is paused just now. Please try again later.");
  }

  let pdf: Buffer;
  try {
    pdf = await renderToBuffer(CheckerReportDocument({ report }));
  } catch (e) {
    console.error("[checker] PDF failed", e);
    return fail(500, "Sorry, we couldn’t build your PDF just now. Please try again in a moment.");
  }

  const key = randomUUID();
  const sent = await sendCheckerReport(email, report, pdf, key);
  if (!sent.ok) {
    console.error(`[checker] ${sent.error}`);
    return fail(502, "Sorry, we couldn’t send your report just now. Please try again in a moment.");
  }

  const now = new Date();
  const origin = process.env.AUDIT_BASE_URL || new URL(req.url).origin;
  const page = str(body.page, 200).startsWith("/") ? str(body.page, 200) : "/website-checker";

  // Saving the lead and the newsletter step must never undo a sent report.
  const tasks: Promise<unknown>[] = [
    saveContact(
      email,
      dropBlanks({
        CHECKER_SITE: report.url.slice(0, 200),
        CHECKER_SCORE: report.overall ?? "",
        CHECKER_DATE: now.toISOString().slice(0, 10),
      })
    ).then((r) => !r.ok && console.warn(`[checker] contact not saved: ${r.error}`)),
    sendCheckerNotification(email, report, newsletter, key).then((r) => !r.ok && console.warn(`[checker] notify: ${r.error}`)),
  ];
  if (newsletter && newsletterConfigured()) {
    tasks.push(
      (async () => {
        const found = await findContact(email);
        if (found.ok && found.contact.found && found.contact.onMarketingList && !found.contact.unsubscribed) return;
        const attrs: BrevoAttributes = {
          MARKETING_CONSENT: true,
          MARKETING_CONSENT_AT: now.toISOString(),
          MARKETING_CONSENT_SOURCE: `Website checker (${origin}${page}), single opt-in, wording ${CHECKER_NEWSLETTER_VERSION}: "${CHECKER_NEWSLETTER_TEXT}"`,
        };
        if (found.ok && !found.contact.found) Object.assign(attrs, { LEAD_SOURCE: "Website – Website checker", CAMPAIGN_ID: "website_checker" });
        const r = await subscribeContact(email, attrs);
        if (!r.ok) return console.warn(`[checker] newsletter: ${r.error}`);
        const w = await sendWelcome(email, "");
        if (!w.ok) console.warn(`[checker] welcome: ${w.error}`);
      })()
    );
  }
  await Promise.allSettled(tasks);
  return done();
}
