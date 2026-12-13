"use client";

import { useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { OUTCOMES, STEPS, WHAT_WE_CHECK } from "@/content/checker";
import type { Report, Step, StreamEvent } from "@/lib/checker/types";
import { track } from "@/lib/checker/analytics";
import ReportView from "./ReportView";

/**
 * The Website Performance Checker: address in → live progress → report.
 * The server streams one JSON line per finished step, then the report.
 */
type State =
  | { kind: "idle"; fieldError?: string }
  | { kind: "running"; host: string; steps: Partial<Record<Step, "done" | "failed">> }
  | { kind: "error"; code: Extract<StreamEvent, { type: "error" }>["code"]; message: string }
  | { kind: "report"; report: Report; signed: string };

const LOOKS_LIKE_URL = /^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/\S*)?$/i;

const btn =
  "inline-flex h-[54px] items-center justify-center whitespace-nowrap rounded-full bg-ink px-8 font-ui text-[0.7rem] font-bold uppercase tracking-[0.18em] text-white transition-opacity duration-300 hover:opacity-85 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink";

export default function CheckerApp() {
  const [url, setUrl] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const topRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function run(e?: React.FormEvent) {
    e?.preventDefault();
    const value = url.trim();
    if (!LOOKS_LIKE_URL.test(value)) {
      setState({ kind: "idle", fieldError: "That doesn’t look like a website address. Try something like yourbusiness.co.uk." });
      inputRef.current?.focus();
      return;
    }
    const host = value.replace(/^https?:\/\//i, "").split("/")[0].replace(/^www\./i, "");
    setState({ kind: "running", host, steps: {} });
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    track("checker_start");

    try {
      const res = await fetch("/api/checker/run", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: value }),
      });
      if (!res.body) throw new Error("no body");
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      let finished = false;
      for (;;) {
        const { value: chunk, done } = await reader.read();
        if (done) break;
        buf += dec.decode(chunk, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue;
          const ev = JSON.parse(line) as StreamEvent;
          if (ev.type === "step")
            setState((s) => (s.kind === "running" ? { ...s, steps: { ...s.steps, [ev.step]: ev.state } } : s));
          else if (ev.type === "report") {
            finished = true;
            setState({ kind: "report", report: ev.report, signed: ev.signed });
            track("checker_complete", { score: ev.report.overall ?? -1, issues: ev.report.counts.issue });
            window.scrollTo({ top: 0, behavior: "auto" });
          } else if (ev.type === "error") {
            finished = true;
            if (ev.code === "invalid") setState({ kind: "idle", fieldError: ev.message });
            else setState({ kind: "error", code: ev.code, message: ev.message });
            track("checker_error", { code: ev.code });
          }
        }
      }
      if (!finished) throw new Error("stream ended");
    } catch {
      setState({ kind: "error", code: "unreachable", message: "The check stopped before it finished. Please try again in a moment." });
      track("checker_error", { code: "network" });
    }
  }

  const again = () => {
    setState({ kind: "idle" });
    window.scrollTo({ top: 0, behavior: "auto" });
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  if (state.kind === "report") return <ReportView report={state.report} signed={state.signed} onAgain={again} />;

  const running = state.kind === "running";

  return (
    <div ref={topRef} className="scroll-mt-24">
      <section className="mx-auto max-w-[1240px] px-6 pb-20 pt-16 md:px-10 md:pb-24 md:pt-[110px]">
        <div className="font-ui text-[0.7rem] uppercase tracking-[0.24em] text-grey">Free tool · Website performance checker</div>
        <h1 className="mt-5 max-w-[900px] text-[clamp(2.5rem,7vw,4.25rem)] font-light leading-[1.04] tracking-[-0.03em]">
          How well is your website really working?
        </h1>
        <p className="mt-6 max-w-[620px] text-[1.05rem] leading-relaxed text-grey md:text-[1.125rem]">
          Enter your address and we’ll check its speed, search visibility, accessibility and technical health in about a minute. An honest first read, with no email needed.
        </p>

        {running ? (
          <div className="mt-12 max-w-[640px]" aria-live="polite">
            <div className="font-ui text-[0.7rem] uppercase tracking-[0.22em] text-grey">Analysing</div>
            <div className="mt-2 break-all text-[1.5rem] font-light">{state.host}</div>
            <ol className="mt-6 space-y-3">
              {STEPS.map((s) => {
                const st = state.steps[s.id];
                return (
                  <li key={s.id} className="flex items-center gap-3 text-[1rem]">
                    <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center">
                      {st === "done" ? (
                        <svg viewBox="0 0 16 16" className="h-4 w-4"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="#1a1917" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      ) : st === "failed" ? (
                        <span className="h-px w-3 bg-grey" />
                      ) : (
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border border-rule border-t-ink motion-reduce:animate-none" />
                      )}
                    </span>
                    <span className={st ? "text-ink" : "text-grey"}>
                      {s.label}
                      {st === "failed" && <span className="font-ui text-[0.8rem] text-grey"> · couldn’t run, the report will say why</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-6 font-ui text-[0.8rem] text-grey">This usually takes 30–60 seconds. Google’s speed test is the slow part.</p>
          </div>
        ) : state.kind === "error" ? (
          <div className="mt-12 max-w-[640px]" role="alert">
            <h2 className="text-[1.75rem] font-light">
              {state.code === "limit" ? "You’ve run a few checks already." : state.code === "blocked" ? "We can’t check that address." : "We couldn’t reach that site."}
            </h2>
            <p className="mt-3 text-[1.05rem] leading-relaxed text-[#3a362e]">{state.message}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={again} className={btn}>
                Try again
              </button>
              {state.code === "limit" && (
                <Link href="/book?from=checker" className="group inline-flex h-[54px] items-center whitespace-nowrap rounded-full border border-ink px-8 font-ui text-[0.7rem] font-bold uppercase tracking-[0.18em] transition-colors duration-300 hover:bg-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
                  <span className="text-ink transition-colors duration-300 group-hover:text-white">Book a discovery call →</span>
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            <form onSubmit={run} noValidate className="mt-12 flex max-w-[820px] flex-wrap items-end gap-5">
              <div className="flex min-w-[min(100%,380px)] flex-1 flex-col gap-2">
                <label htmlFor="checker-url" className="font-ui text-[0.65rem] uppercase tracking-[0.22em] text-grey">
                  Your website address
                </label>
                <input
                  ref={inputRef}
                  id="checker-url"
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={url}
                  onChange={(e) => (setUrl(e.target.value), state.fieldError && setState({ kind: "idle" }))}
                  placeholder="yourbusiness.co.uk"
                  aria-invalid={Boolean(state.fieldError) || undefined}
                  aria-describedby={state.fieldError ? "checker-url-error" : undefined}
                  className="border-0 border-b border-ink bg-transparent py-3 text-[1.5rem] font-light text-ink placeholder:text-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                />
              </div>
              <button type="submit" className={btn}>
                Analyse my website →
              </button>
            </form>
            {state.fieldError ? (
              <p id="checker-url-error" role="alert" className="mt-4 max-w-[820px] text-[0.95rem] text-ink">
                <strong className="font-bold">Check the address.</strong> {state.fieldError}
              </p>
            ) : (
              <p className="mt-4 font-ui text-[0.8rem] text-grey">Free · Results in about a minute · We only look at public pages</p>
            )}
          </>
        )}
      </section>

      <section className="border-t border-rule">
        <div className="mx-auto max-w-[1240px] px-6 py-20 md:px-10">
          <div className="flex flex-wrap items-baseline justify-between gap-6">
            <h2 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-light tracking-[-0.02em]">What we check</h2>
            <p className="max-w-[460px] text-[0.9rem] leading-relaxed text-grey">
              Every check says where its result comes from. If something can’t be tested automatically, the report says so instead of guessing.
            </p>
          </div>
          <ol className="mt-12 grid grid-cols-1 border-t border-ink sm:grid-cols-2 lg:grid-cols-5">
            {WHAT_WE_CHECK.map((c) => (
              <li key={c.n} className="pb-6 pr-6 pt-6">
                <div className="font-ui text-[0.75rem] text-grey">{c.n}</div>
                <h3 className="mt-3 text-[1.2rem]">{c.title}</h3>
                <p className="mt-2 text-[0.9rem] leading-relaxed text-[#3a362e]">{c.body}</p>
                <p className="mt-4 font-ui text-[0.7rem] uppercase tracking-[0.14em] text-grey">{c.source}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-6 pb-20 md:px-10">
        <ul className="grid gap-10 md:grid-cols-3">
          {OUTCOMES.map((o) => (
            <li key={o.title}>
              <div className="font-ui text-[0.65rem] uppercase tracking-[0.22em] text-grey">{o.eyebrow}</div>
              <h3 className="mt-3 text-[1.2rem]">{o.title}</h3>
              <p className="mt-2 text-[0.9rem] leading-relaxed text-[#3a362e]">{o.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-16 max-w-[860px] font-ui text-[0.75rem] leading-relaxed text-grey">
          <strong className="font-bold text-ink">An automated first read, not a full audit.</strong> Results come from public tools and a scan of your homepage at the time you run the check. Some things, like how clear your navigation is or how well your content speaks to customers, need a person to judge. The report marks those clearly.
        </p>
      </section>
    </div>
  );
}
