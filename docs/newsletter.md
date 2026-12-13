# Newsletter pop-up and mailing list

A sign-up invitation on noovadata.com that builds the noova mailing list in
Brevo, with double opt-in (UK GDPR / PECR).

## How it works

| Part | File |
|---|---|
| Copy and consent wording (with version) | `content/newsletter.ts` |
| Pop-up (timing, form, states, focus, analytics) | `components/newsletter/NewsletterPopup.tsx` |
| When it may show (stored on the visitor's device) | `lib/newsletter/frequency.ts` |
| Sign-up route | `app/api/subscribe/route.ts` |
| Brevo calls | `lib/newsletter/brevo.ts` |
| Analytics events | `lib/newsletter/analytics.ts` |
| Page the confirmation link opens | `app/[locale]/subscribed/page.tsx` |

1. The pop-up appears **5 seconds** after arrival or after **30% of the page**
   is scrolled, whichever comes first. If the cookie banner hasn't been answered
   yet, the pop-up sits above it and the banner is still there afterwards. Never on the audit, Privacy, Cookies or `/subscribed` pages, and
   never for visits that arrive from one of our emails (`utm_medium=email`).
2. **Once per visit at most.** Closed → hidden for **7 days**. Signed up → never
   again on that browser.
3. The visitor types an email **and** ticks the (unticked) box, then presses
   Join. Closing the pop-up is never consent.
4. `/api/subscribe` checks it, drops bots (hidden honeypot field, or sent less
   than 1.5 s after the pop-up opened), limits bursts per IP, and then:
   - **already on the marketing list** → sends nothing, answers as for a new
     sign-up (so the form never reveals who is subscribed);
   - **otherwise** → asks Brevo to send the confirmation email. The contact is
     added to "noova – marketing (consented)" **only when they click the link**,
     then lands on `/subscribed`.
5. Recorded on each contact (existing Brevo attributes): `MARKETING_CONSENT`,
   `MARKETING_CONSENT_AT` (when they submitted), `MARKETING_CONSENT_SOURCE`
   (the page, "double opt-in", the wording version and the exact wording). Brevo
   records the confirmation click itself. New contacts also get `LEAD_SOURCE`
   ("Website – Newsletter pop-up", or the UTM source / referring site),
   `CAMPAIGN_ID` and `UTM_*`. Contacts who already exist (e.g. from the audit)
   keep their original source.

If you change the consent wording, bump `CONSENT_VERSION` in
`content/newsletter.ts`.

## One-time setup in Brevo

`BREVO_API_KEY` and `BREVO_LIST_MARKETING` are already in Vercel (Production)
from the audit. Then:

1. **Sender domain.** Brevo → Senders, Domains & Dedicated IPs → Domains → add
   `noovadata.com` and add the DKIM and DMARC records it shows at your DNS
   provider. (Separate from the Resend records; both can coexist.) Add the sender
   `jessica@noovadata.com` (or `hello@`).
2. **Confirmation template.** Brevo → Campaigns → Templates → New template.
   Subject e.g. "Confirm your place on the noova list". Body: one short line and
   a button whose link is `{{ doubleoptin }}` (Brevo requires this exact tag).
   Save and **activate** it, and note its id (#number in the template list).
3. **Vercel.** Project `website` → Settings → Environment Variables → add
   `BREVO_DOI_TEMPLATE_ID` = that id, environment **Production**. Redeploy.
   The pop-up appears only once all three Brevo variables are set.
4. **Every campaign** goes to the "noova – marketing (consented)" list only.
   Brevo adds an unsubscribe link to every campaign; keep it. Put the company's
   details in the email footer: NOOVA Data LTD, company number, registered
   address.

## Measuring it

GA4 events (sent only with analytics consent, never with personal details):

| Event | Params |
|---|---|
| `newsletter_popup_view` | `trigger` (time / scroll), `device`, `page` |
| `newsletter_popup_dismiss` | `method` (close / escape / backdrop / continue), `device`, `page` |
| `newsletter_form_submit` | `device`, `page` |
| `newsletter_subscribe_success` | `device`, `page` |
| `newsletter_subscribe_error` | `status`, `device` |

Conversion rate = `newsletter_subscribe_success` ÷ `newsletter_popup_view`
(GA4 → Explore). Traffic source and device category come with every GA4 event.
Because GA4 only counts visitors who accepted analytics, the true number of
sign-ups is in Brevo: list "noova – marketing (consented)", filter
`MARKETING_CONSENT_SOURCE` contains "Newsletter pop-up". Requests that were
sent but never confirmed appear in Brevo's double opt-in reports.

## Testing locally

`npm run dev` shows the pop-up even without Brevo keys: sign-ups are only
logged in the terminal. To see it again, clear `noova-newsletter` from
localStorage and `noova-newsletter-shown` from sessionStorage (DevTools →
Application), or use a private window. Test real sign-ups only with addresses
you own.
