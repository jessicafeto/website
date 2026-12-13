"use client";

import { useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { CHECKER_NEWSLETTER_TEXT } from "@/content/checker";
import type { Report } from "@/lib/checker/types";
import { track } from "@/lib/checker/analytics";

/**
 * "Email me the full report": sends the signed report back to the server,
 * which renders the PDF and emails it once. The newsletter box is separate,
 * optional and unticked; ticking it starts the usual double opt-in.
 */
export default function EmailReportForm({ report, signed, issueCount }: { report: Report; signed: string; issueCount: number }) {
  const [email, setEmail] = useState("");
  const [newsletter, setNewsletter] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const started = useRef(Date.now());
  const honeypot = useRef<HTMLInputElement>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setState("error");
      setError("Please enter a valid email address, like you@yourbusiness.com.");
      return;
    }
    setState("sending");
    track("checker_pdf_request", { newsletter });
    try {
      const res = await fetch("/api/checker/email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          newsletter,
          report,
          signed,
          company_url: honeypot.current?.value ?? "",
          elapsedMs: Date.now() - started.current,
          page: window.location.pathname,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error || "Sorry, we couldn’t send your report just now. Please try again in a moment.");
      setSentTo(email.trim());
      setState("sent");
      track("checker_pdf_sent", { newsletter });
    } catch (err) {
      setState("error");
      setError((err as Error).message);
    }
  }

  if (state === "sent")
    return (
      <div role="status" className="max-w-[640px]">
        <div className="font-ui text-[0.7rem] uppercase tracking-[0.22em] text-grey">The full report</div>
        <h2 className="mt-4 text-[clamp(1.75rem,4vw,2.5rem)] font-light tracking-[-0.02em]">On its way.</h2>
        <p className="mt-4 text-[1.05rem] leading-relaxed text-[#3a362e]">
          We’ve sent the PDF to <strong className="font-bold text-ink">{sentTo}</strong>. It usually arrives within a couple of minutes; check your spam folder if not.
          {newsletter && " We’ve also sent a link to confirm your newsletter sign-up."}
        </p>
      </div>
    );

  return (
    <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:gap-16">
      <div>
        <div className="font-ui text-[0.7rem] uppercase tracking-[0.22em] text-grey">The full report</div>
        <h2 className="mt-4 text-[clamp(1.75rem,4vw,2.5rem)] font-light tracking-[-0.02em]">Get every finding as a PDF.</h2>
        <p className="mt-4 max-w-[460px] text-[1.05rem] leading-relaxed text-[#3a362e]">
          {issueCount ? `All ${issueCount} issue${issueCount === 1 ? "" : "s"} with recommended fixes` : "Every check"}, plus the checks that passed. We’ll send it once. That’s all, unless you tick the box.
        </p>
      </div>
      <form onSubmit={submit} noValidate className="max-w-[520px]">
        <label htmlFor="report-email" className="font-ui text-[0.65rem] uppercase tracking-[0.22em] text-grey">
          Email address
        </label>
        <input
          id="report-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => (setEmail(e.target.value), state === "error" && setState("idle"))}
          aria-invalid={state === "error" || undefined}
          aria-describedby={state === "error" ? "report-email-error" : undefined}
          placeholder="you@yourbusiness.com"
          className="mt-2 block w-full border-0 border-b border-ink bg-transparent py-3 text-[1.25rem] font-light text-ink placeholder:text-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        />
        {state === "error" && (
          <p id="report-email-error" role="alert" className="mt-3 text-[0.9rem] text-ink">
            <strong className="font-bold">Not sent.</strong> {error}
          </p>
        )}
        {/* Bots fill this; people never see it. */}
        <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
          <label>
            Company website <input ref={honeypot} type="text" name="company_url" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <label className="mt-6 flex cursor-pointer items-start gap-3 text-[0.9rem] leading-relaxed text-[#3a362e]">
          <input
            type="checkbox"
            checked={newsletter}
            onChange={(e) => setNewsletter(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 accent-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          />
          <span>
            {CHECKER_NEWSLETTER_TEXT} <span className="text-grey">(Optional)</span>
          </span>
        </label>
        <button
          type="submit"
          disabled={state === "sending"}
          className="mt-8 inline-flex h-12 items-center whitespace-nowrap rounded-full bg-ink px-7 font-ui text-[0.7rem] font-bold uppercase tracking-[0.16em] text-white transition-opacity duration-300 hover:opacity-85 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          {state === "sending" ? "Sending…" : "Send my report →"}
        </button>
        <p className="mt-5 font-ui text-[0.75rem] text-grey">
          How we look after your data:{" "}
          <Link href="/privacy" className="underline underline-offset-2">
            Privacy Policy
          </Link>
        </p>
      </form>
    </div>
  );
}
