"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Link, usePathname } from "@/i18n/navigation";
import { useConsent } from "@/components/consent/ConsentProvider";
import BrandName from "@/components/BrandName";
import { CONSENT_TEXT, NEWSLETTER_COPY as C, cleanEmail, cleanName, isEmail } from "@/content/newsletter";
import { trackNewsletter } from "@/lib/newsletter/analytics";
import {
  captureLanding,
  markShown,
  mayShow,
  remember,
  type Landing,
} from "@/lib/newsletter/frequency";

const EASE = [0.2, 0.6, 0.2, 1] as [number, number, number, number];
const DELAY_MS = 5_000;
const SCROLL_SHARE = 0.3;

/** Pages where an invitation would get in the way. */
const SKIP = ["/brand-growth-audit", "/privacy", "/cookies", "/subscribed"];

type Step = "form" | "sending" | "sent";
type DismissMethod = "close" | "escape" | "backdrop" | "continue";

/**
 * The newsletter invitation. It appears once per visit at most, 5 seconds
 * after arrival or after 30% of the page is scrolled (whichever comes first).
 * The timer starts on arrival, not after the cookie banner: if the banner is
 * still unanswered, the pop-up sits above it and the banner is there again
 * once the pop-up closes (no tracking starts either way). After a dismissal it
 * stays away for 7 days; after a sign-up, for good (lib/newsletter/frequency).
 *
 * Closing it is never consent: the visitor must type an email, tick the box
 * and press Join. They join the list straight away and Brevo sends a welcome
 * email that greets them by first name (the name is optional).
 *
 * `enabled` is false until Brevo is configured (see app/[locale]/layout.tsx),
 * so the pop-up never appears on a site that can't take the sign-up.
 */
export default function NewsletterPopup({ enabled }: { enabled: boolean }) {
  const pathname = usePathname();
  const { ready, prefsOpen } = useConsent();

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("form");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [consent, setConsent] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [consentError, setConsentError] = useState("");
  const [formError, setFormError] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [mobile, setMobile] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const openedAt = useRef(0);
  const trigger = useRef("");
  const landing = useRef<Landing | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const skip = SKIP.some((p) => pathname.startsWith(p));
  const armed = enabled && ready && !prefsOpen && !skip;

  // Remember how this visit began (UTM tags, referrer) on the first page.
  useEffect(() => {
    if (enabled) landing.current = captureLanding();
  }, [enabled]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Wait for the delay or the scroll depth, whichever comes first.
  useEffect(() => {
    if (!armed || open || !mayShow()) return;
    if (landing.current?.utm.medium.toLowerCase() === "email") return; // came from our own email

    const show = (why: string) => {
      if (!mayShow()) return;
      trigger.current = why;
      markShown();
      returnFocus.current = document.activeElement as HTMLElement | null;
      openedAt.current = Date.now();
      setOpen(true);
    };
    const timer = window.setTimeout(() => show("time"), DELAY_MS);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= SCROLL_SHARE) show("scroll");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [armed, open]);

  const device = mobile ? "mobile" : "desktop";

  useEffect(() => {
    if (open) trackNewsletter("newsletter_popup_view", { trigger: trigger.current, device, page: pathname });
    // Only when it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = useCallback(
    (method: DismissMethod) => {
      setOpen(false);
      if (step !== "sent") {
        remember("dismissed");
        trackNewsletter("newsletter_popup_dismiss", { method, device, page: pathname });
      }
      returnFocus.current?.focus?.();
    },
    [step, device, pathname]
  );

  // Escape closes, Tab stays inside, the page behind doesn't scroll.
  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => {
      if (!mobile) emailRef.current?.focus({ preventScroll: true });
      else dialogRef.current?.focus({ preventScroll: true });
    }, 450);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close("escape");
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([tabindex="-1"]):not([disabled])'
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close, mobile]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step === "sending") return;
    // Read the box itself, not only React state: iOS AutoFill can fill it
    // without firing a change event.
    const value = cleanEmail(emailRef.current?.value || email);
    if (value !== email) setEmail(value);
    const name = cleanName(nameRef.current?.value || firstName);
    setFirstName(name);
    const eErr = !value ? C.errors.emailMissing : isEmail(value) ? "" : C.errors.emailInvalid;
    const cErr = consent ? "" : C.errors.consent;
    setEmailError(eErr);
    setConsentError(cErr);
    setFormError("");
    if (eErr) return emailRef.current?.focus();
    if (cErr) return consentRef.current?.focus();

    setStep("sending");
    trackNewsletter("newsletter_form_submit", { device, page: pathname });
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: value,
          firstName: name,
          consent: true,
          page: pathname,
          utm: landing.current?.utm ?? {},
          referrer: landing.current?.referrer ?? "",
          elapsedMs: Date.now() - openedAt.current,
          company_url: honeypot,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        field?: string;
      };
      if (res.ok && data.ok) {
        remember("subscribed");
        setStep("sent");
        trackNewsletter("newsletter_subscribe_success", { device, page: pathname });
        return;
      }
      setStep("form");
      if (data.field === "email") setEmailError(data.error ?? C.errors.emailInvalid);
      else if (data.field === "consent") setConsentError(data.error ?? C.errors.consent);
      else setFormError(data.error ?? C.errors.network);
      trackNewsletter("newsletter_subscribe_error", { status: res.status, device });
    } catch {
      setStep("form");
      setFormError(C.errors.network);
      trackNewsletter("newsletter_subscribe_error", { status: 0, device });
    }
  }

  if (!enabled) return null;

  const sending = step === "sending";
  const card = mobile
    ? { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } }
    : {
        initial: { opacity: 0, y: 16, scale: 0.98 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 16, scale: 0.98 },
      };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[190] flex items-end justify-center md:items-center md:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          <div
            className="absolute inset-0 bg-[rgba(20,18,16,0.42)] backdrop-blur-[6px]"
            onClick={() => close("backdrop")}
            aria-hidden
          />

          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="nl-title"
            aria-describedby="nl-body"
            tabIndex={-1}
            {...card}
            transition={{ duration: mobile ? 0.5 : 0.6, ease: EASE, delay: mobile ? 0 : 0.05 }}
            className="relative flex max-h-[92svh] w-full flex-col overflow-y-auto rounded-t-[20px] bg-white text-ink shadow-[0_-20px_60px_-20px_rgba(30,26,22,0.4)] outline-none md:max-h-[calc(100svh-3rem)] md:min-h-[37rem] md:max-w-[55rem] md:flex-row md:overflow-hidden md:rounded-xl md:shadow-[0_30px_80px_-24px_rgba(30,26,22,0.45)]"
          >
            <button
              type="button"
              onClick={() => close("close")}
              aria-label={C.close}
              className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-ink transition-opacity hover:opacity-70 md:right-5 md:top-5 md:bg-transparent md:text-grey md:hover:text-ink"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.4">
                <path d="M2 2l12 12M14 2L2 14" />
              </svg>
            </button>

            {/* Picture: a strip on mobile, a panel on larger screens. */}
            <div className="relative h-32 shrink-0 bg-white md:h-auto md:w-[36%] lg:w-[22.5rem]">
              <Image
                src="/hero/marketing.jpg"
                alt=""
                fill
                sizes="(max-width: 767px) 100vw, 360px"
                className="object-cover object-[74%_64%] grayscale md:object-[82%_center]"
              />
              <span className="absolute left-1/2 top-2 h-1 w-9 -translate-x-1/2 rounded-full bg-white/80 md:hidden" aria-hidden />
              <p className="absolute bottom-6 left-7 hidden text-[0.69rem] uppercase tracking-[0.2em] text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.35)] md:block">
                London · <BrandName text="noova" /> studio
              </p>
            </div>

            <div className="relative flex flex-1 flex-col px-6 pb-8 pt-6 md:px-10 md:pb-10 md:pt-12 lg:px-14 lg:pb-11 lg:pt-14">

              {step !== "sent" ? (
                <form onSubmit={submit} noValidate className="flex flex-1 flex-col">
                  <p className="text-[0.625rem] uppercase tracking-[0.22em] text-grey md:text-[0.69rem]">{C.eyebrow}</p>
                  <h2 id="nl-title" className="mt-3 text-[1.875rem] font-light leading-[1.1] tracking-[-0.02em] md:mt-[1.125rem] md:text-[2.5rem] md:leading-[1.08]">
                    <BrandName text={C.title} />
                  </h2>
                  <p id="nl-body" className="mt-3 max-w-[40ch] text-[0.875rem] leading-[1.55] text-grey md:mt-4 md:text-[0.9375rem] md:leading-[1.6]">
                    {C.body}
                  </p>

                  <label htmlFor="nl-name" className="mt-6 text-[0.625rem] uppercase tracking-[0.2em] text-grey md:mt-8 md:text-[0.69rem]">
                    {C.nameLabel}
                  </label>
                  <input
                    ref={nameRef}
                    id="nl-name"
                    type="text"
                    autoComplete="given-name"
                    autoCapitalize="words"
                    maxLength={40}
                    placeholder={C.namePlaceholder}
                    // Uncontrolled, like the email box, so AutoFill isn't lost.
                    defaultValue={firstName}
                    disabled={sending}
                    className="mt-1.5 h-11 border-0 border-b border-light bg-transparent p-0 text-[1rem] text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink transition-colors placeholder:text-light focus:border-ink md:text-[1.0625rem]"
                  />

                  <label htmlFor="nl-email" className="mt-5 text-[0.625rem] uppercase tracking-[0.2em] text-grey md:mt-6 md:text-[0.69rem]">
                    {C.emailLabel}
                  </label>
                  <input
                    ref={emailRef}
                    id="nl-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder={C.emailPlaceholder}
                    // Uncontrolled on purpose: iOS AutoFill can fill the box without
                    // a change event, and a controlled input would then be wiped on
                    // the next re-render (e.g. ticking the consent box).
                    defaultValue={email}
                    onInput={() => emailError && setEmailError("")}
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? "nl-email-error" : undefined}
                    disabled={sending}
                    className={`mt-1.5 h-11 border-0 border-b bg-transparent p-0 text-[1rem] text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink transition-colors placeholder:text-light focus:border-ink md:text-[1.0625rem] ${
                      emailError ? "border-[#9b1c1c]" : "border-light"
                    }`}
                  />
                  <p id="nl-email-error" role="alert" className="min-h-5 pt-1.5 text-[0.75rem] text-[#9b1c1c]">
                    {emailError}
                  </p>

                  {/* Honeypot: hidden from people, filled in by bots. */}
                  <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
                    <label>
                      Company website
                      <input type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                    </label>
                  </div>

                  <label className="mt-2 flex cursor-pointer items-start gap-3">
                    <input
                      ref={consentRef}
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => {
                        setConsent(e.target.checked);
                        setConsentError("");
                      }}
                      aria-invalid={Boolean(consentError)}
                      aria-describedby={consentError ? "nl-consent-error" : undefined}
                      disabled={sending}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-ink md:h-[1.125rem] md:w-[1.125rem]"
                    />
                    <span className="text-[0.8125rem] leading-[1.55] text-[#3a362f]">
                      <BrandName text={CONSENT_TEXT} />
                    </span>
                  </label>
                  <p id="nl-consent-error" role="alert" className="min-h-[1.125rem] pl-8 pt-1 text-[0.75rem] text-[#9b1c1c]">
                    {consentError}
                  </p>

                  {formError && (
                    <p role="alert" className="mt-1 text-[0.8125rem] leading-[1.5] text-[#9b1c1c]">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    className="mt-5 flex h-[3.25rem] items-center justify-center gap-2.5 rounded-full bg-ink text-[0.75rem] uppercase tracking-[0.2em] text-white transition-opacity duration-300 hover:opacity-90 disabled:opacity-80 md:mt-auto"
                  >
                    {sending && (
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-[1.5px] border-white/35 border-t-white" aria-hidden />
                    )}
                    {sending ? C.sending : C.cta}
                  </button>
                  <p className="mt-3.5 text-center text-[0.6875rem] leading-[1.5] text-grey md:text-[0.75rem]">
                    {C.privacyLead}{" "}
                    <Link href="/privacy" className="text-ink hover:opacity-70">
                      {/* Underline on a span: the global `a` rule removes it from links. */}
                      <span className="underline underline-offset-2">{C.privacyLink}</span>
                    </Link>
                    .
                  </p>
                </form>
              ) : (
                <div className="flex flex-1 flex-col justify-center py-6 md:py-0" role="status">
                  <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.2">
                    <rect x="4" y="10" width="36" height="24" rx="2" />
                    <path d="M4 12l18 13 18-13" />
                  </svg>
                  <h2 id="nl-title" className="mt-7 text-[1.875rem] font-light leading-[1.08] tracking-[-0.02em] md:text-[2.5rem]">
                    {C.sentTitle}
                  </h2>
                  <p id="nl-body" className="mt-4 max-w-[38ch] text-[0.9375rem] leading-[1.6] text-grey">
                    {C.sentThanks}
                    {firstName ? `, ${firstName}` : ""}. {C.sentBodyBefore}{" "}
                    <strong className="font-bold text-ink">{email.trim()}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => close("continue")}
                    className="mt-9 h-12 self-start rounded-full border border-ink bg-white px-7 text-[0.75rem] uppercase tracking-[0.2em] text-ink transition-colors duration-300 hover:bg-ink hover:text-white"
                  >
                    {C.continue}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
