import "server-only";
import type { BrevoAttributes } from "@/lib/audit/brevo";

/**
 * Brevo calls for the newsletter sign-up (single opt-in).
 *
 * The visitor ticks the consent box and presses Join: they are added to
 * BREVO_LIST_MARKETING straight away, with the consent wording, time and page
 * recorded on their contact. Brevo then sends them the welcome email
 * (template BREVO_WELCOME_TEMPLATE_ID, greeting them by first name).
 *
 * Env: BREVO_API_KEY, BREVO_LIST_MARKETING, BREVO_WELCOME_TEMPLATE_ID
 * (without the template the sign-up still works; only the welcome is skipped).
 */
const API = "https://api.brevo.com/v3";

export function newsletterConfigured(): boolean {
  return Boolean(
    process.env.BREVO_API_KEY && process.env.BREVO_LIST_MARKETING
  );
}

const headers = () => ({
  "api-key": process.env.BREVO_API_KEY as string,
  "content-type": "application/json",
  accept: "application/json",
});

export type ExistingContact =
  | { found: false }
  | { found: true; onMarketingList: boolean; unsubscribed: boolean };

/** Is this email already a contact, and already on the marketing list? */
export async function findContact(
  email: string
): Promise<{ ok: true; contact: ExistingContact } | { ok: false; error: string }> {
  try {
    const res = await fetch(
      `${API}/contacts/${encodeURIComponent(email)}?identifierType=email_id`,
      { headers: headers(), signal: AbortSignal.timeout(8000) }
    );
    if (res.status === 404) return { ok: true, contact: { found: false } };
    if (!res.ok)
      return { ok: false, error: `Brevo ${res.status} on contact lookup` };
    const data = (await res.json()) as {
      listIds?: number[];
      emailBlacklisted?: boolean;
    };
    const list = Number(process.env.BREVO_LIST_MARKETING);
    return {
      ok: true,
      contact: {
        found: true,
        onMarketingList: (data.listIds ?? []).includes(list),
        unsubscribed: Boolean(data.emailBlacklisted),
      },
    };
  } catch (e) {
    return { ok: false, error: `Brevo lookup failed: ${(e as Error).message}` };
  }
}

/**
 * Add (or update) the contact and put them on the marketing list. They have
 * just given fresh consent, so a past unsubscribe is lifted.
 */
export async function subscribeContact(
  email: string,
  attributes: BrevoAttributes
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch(`${API}/contacts`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({
        email,
        attributes,
        listIds: [Number(process.env.BREVO_LIST_MARKETING)],
        emailBlacklisted: false,
        updateEnabled: true,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return { ok: true };
    const detail = await res.text().catch(() => "");
    return { ok: false, error: `Brevo ${res.status}: ${detail.slice(0, 300)}` };
  } catch (e) {
    return { ok: false, error: `Brevo subscribe failed: ${(e as Error).message}` };
  }
}

/** Send the welcome email: "Hi {first name}, thanks for subscribing". */
export async function sendWelcome(
  email: string,
  firstName: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const templateId = Number(process.env.BREVO_WELCOME_TEMPLATE_ID);
  if (!templateId) return { ok: false, error: "BREVO_WELCOME_TEMPLATE_ID is not set" };
  try {
    const res = await fetch(`${API}/smtp/email`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({
        templateId,
        to: [firstName ? { email, name: firstName } : { email }],
        params: { FIRSTNAME: firstName || "there" },
        tags: ["newsletter-welcome"],
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return { ok: true };
    const detail = await res.text().catch(() => "");
    return { ok: false, error: `Brevo ${res.status}: ${detail.slice(0, 300)}` };
  } catch (e) {
    return { ok: false, error: `Brevo welcome failed: ${(e as Error).message}` };
  }
}
