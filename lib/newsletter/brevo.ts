import "server-only";
import type { BrevoAttributes } from "@/lib/audit/brevo";

/**
 * Brevo calls for the newsletter sign-up (double opt-in).
 *
 * The visitor is NOT added to the marketing list when they submit the form.
 * Brevo emails them a confirmation link (template BREVO_DOI_TEMPLATE_ID), and
 * only when they click it are they added to BREVO_LIST_MARKETING, with the
 * attributes sent here. Brevo records the confirmation itself.
 *
 * Env: BREVO_API_KEY, BREVO_LIST_MARKETING, BREVO_DOI_TEMPLATE_ID
 */
const API = "https://api.brevo.com/v3";

export function newsletterConfigured(): boolean {
  return Boolean(
    process.env.BREVO_API_KEY &&
      process.env.BREVO_LIST_MARKETING &&
      process.env.BREVO_DOI_TEMPLATE_ID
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

/** Ask Brevo to send the confirmation email. */
export async function sendDoubleOptIn(
  email: string,
  attributes: BrevoAttributes,
  redirectionUrl: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch(`${API}/contacts/doubleOptinConfirmation`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({
        email,
        attributes,
        includeListIds: [Number(process.env.BREVO_LIST_MARKETING)],
        templateId: Number(process.env.BREVO_DOI_TEMPLATE_ID),
        redirectionUrl,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return { ok: true };
    const detail = await res.text().catch(() => "");
    return { ok: false, error: `Brevo ${res.status}: ${detail.slice(0, 300)}` };
  } catch (e) {
    return { ok: false, error: `Brevo DOI failed: ${(e as Error).message}` };
  }
}
