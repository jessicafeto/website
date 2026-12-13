import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { dropBlanks } from "@/lib/audit/lead";
import type { BrevoAttributes } from "@/lib/audit/brevo";

/**
 * POST /api/booking/webhook — Cal.com tells us about discovery-call bookings.
 *
 * Cal.com signs every request with the webhook's secret (x-cal-signature-256,
 * HMAC-SHA256 of the raw body); anything unsigned or wrongly signed is refused.
 * The booker is saved in Brevo on the "Discovery calls" list. That list is
 * for following up the call, never for marketing: the newsletter needs its
 * own double opt-in.
 *
 * Env: CAL_WEBHOOK_SECRET, BREVO_API_KEY, BREVO_LIST_BOOKINGS
 */
export const runtime = "nodejs";

type CalPayload = {
  triggerEvent?: string;
  payload?: {
    startTime?: string;
    attendees?: { email?: string; name?: string }[];
    responses?: Record<string, { value?: unknown } | undefined>;
    metadata?: Record<string, unknown>;
  };
};

const STATUS: Record<string, string> = {
  BOOKING_CREATED: "Booked",
  BOOKING_RESCHEDULED: "Rescheduled",
  BOOKING_CANCELLED: "Cancelled",
  MEETING_ENDED: "Call held",
  BOOKING_NO_SHOW_UPDATED: "No-show",
};

function signed(raw: string, header: string | null) {
  const secret = process.env.CAL_WEBHOOK_SECRET;
  if (!secret || !header) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(raw).digest("hex"));
  const given = Buffer.from(header.trim());
  return expected.length === given.length && timingSafeEqual(expected, given);
}

const text = (v: unknown, max = 200) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : "");

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > 100_000) return NextResponse.json({ ok: false }, { status: 413 });
  if (!signed(raw, req.headers.get("x-cal-signature-256"))) return NextResponse.json({ ok: false }, { status: 401 });

  let body: CalPayload;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const status = STATUS[body.triggerEvent ?? ""];
  const p = body.payload ?? {};
  const attendee = p.attendees?.[0];
  const email = text(attendee?.email, 254).toLowerCase();
  // Cal.com's own "ping" test and events we don't track: acknowledge and stop.
  if (!status || !email) return NextResponse.json({ ok: true, ignored: true });

  const r = p.responses ?? {};
  const source = text(p.metadata?.source, 40);
  const attributes: BrevoAttributes = dropBlanks({
    FIRSTNAME: text(attendee?.name, 60).split(" ")[0],
    BUSINESS_NAME: text(r.company?.value, 120),
    WEBSITE: text(r.website?.value, 200),
    BOOKING_STATUS: status,
    BOOKING_DATE: text(p.startTime, 40).slice(0, 10),
    ...(body.triggerEvent === "BOOKING_CREATED" ? { BOOKING_SOURCE: source ? `Website – ${source}` : "Website – Book a call" } : {}),
  });

  const list = Number(process.env.BREVO_LIST_BOOKINGS);
  if (!process.env.BREVO_API_KEY || !list) {
    console.error("[booking] Brevo not configured; booking not saved");
    return NextResponse.json({ ok: false }, { status: 503 }); // Cal.com retries
  }
  const res = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ email, attributes, listIds: [list], updateEnabled: true }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!res?.ok) {
    console.error(`[booking] Brevo ${res?.status ?? "network"}: ${res ? (await res.text()).slice(0, 200) : ""}`);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
  console.info(`[booking] ${body.triggerEvent}`);
  return NextResponse.json({ ok: true });
}
