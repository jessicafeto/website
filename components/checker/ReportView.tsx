"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { DISCLAIMER, SCORE_NOTE } from "@/content/checker";
import { CATEGORY_TITLES, type Check, type Report, type Vital } from "@/lib/checker/types";
import { track } from "@/lib/checker/analytics";
import EmailReportForm from "./EmailReportForm";

const eyebrow = "font-ui text-[0.7rem] uppercase tracking-[0.22em] text-grey";
const pillDark =
  "inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full bg-ink px-7 font-ui text-[0.7rem] font-bold uppercase tracking-[0.16em] text-white transition-opacity duration-300 hover:opacity-85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink";
const pillLine =
  "inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full border border-ink px-7 font-ui text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink transition-colors duration-300 hover:bg-ink hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink";

function ScoreRing({ score }: { score: number | null }) {
  const C = 2 * Math.PI * 52;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(score ?? 0));
    return () => cancelAnimationFrame(id);
  }, [score]);
  return (
    <figure
      role="img"
      aria-label={score === null ? "No overall score" : `Overall score ${score} out of 100`}
      className="relative m-0 aspect-square w-[min(240px,62vw)]"
    >
      <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
        <circle cx="60" cy="60" r="52" fill="none" stroke="#e0d9cb" strokeWidth="2.5" />
        {score !== null && (
          <circle
            cx="60" cy="60" r="52" fill="none" stroke="#1a1917" strokeWidth="2.5" strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - shown / 100)}
            transform="rotate(-90 60 60)"
            className="transition-[stroke-dashoffset] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-[clamp(3rem,12vw,4rem)] font-light leading-none tracking-[-0.03em] tabular-nums">{score ?? "–"}</div>
        <div className="mt-1.5 font-ui text-[0.7rem] uppercase tracking-[0.18em] text-grey">{score === null ? "Not scored" : "Out of 100"}</div>
      </div>
    </figure>
  );
}

const PRIORITY_LABEL = { critical: "Critical", high: "High", medium: "Medium", low: "Low" } as const;

function PriorityTag({ p }: { p: NonNullable<Check["priority"]> }) {
  return (
    <span
      className={`inline-flex h-6 items-center whitespace-nowrap rounded-full px-2.5 font-ui text-[0.62rem] font-bold uppercase tracking-[0.16em] ${
        p === "critical" ? "bg-ink text-white" : p === "high" ? "border border-ink text-ink" : "border border-rule text-grey"
      }`}
    >
      {PRIORITY_LABEL[p]}
    </span>
  );
}

function VitalCell({ label, v }: { label: string; v: Vital["field"] }) {
  return (
    <div className="min-w-[8.5rem]">
      <div className="font-ui text-[0.62rem] uppercase tracking-[0.18em] text-grey">{label}</div>
      {v ? (
        <div className="mt-1.5 text-[1.05rem]">
          <span className="tabular-nums">{v.value}</span>{" "}
          <span className={`font-ui text-[0.75rem] ${v.rating === "good" ? "text-grey" : "font-bold text-ink"}`}>{v.rating}</span>
        </div>
      ) : (
        <div className="mt-1.5 font-ui text-[0.8rem] leading-snug text-grey">{label.startsWith("Real") ? "Not enough real-visitor data yet" : "Real visitors only"}</div>
      )}
    </div>
  );
}

export default function ReportView({ report, signed, onAgain }: { report: Report; signed: string; onAgain: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [showAll, setShowAll] = useState(false);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const issues = report.checks.filter((c) => c.status === "issue");
  const notRun = report.checks.filter((c) => c.status === "not_run");
  const manual = report.checks.filter((c) => c.status === "manual");
  const visible = showAll ? issues : issues.slice(0, 6);
  const checkedAt = new Date(report.checkedAt);
  const when = `${checkedAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} at ${checkedAt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
  const hasField = report.vitals.some((v) => v.field);

  return (
    <article aria-labelledby="report-title">
      {/* Header */}
      <section className="mx-auto max-w-[1240px] px-6 pb-12 pt-16 md:px-10 md:pt-24">
        <div className={eyebrow}>Website performance report</div>
        <h1 id="report-title" ref={headingRef} tabIndex={-1} className="mt-4 break-words text-[clamp(2.25rem,6vw,4rem)] font-light leading-[1.04] tracking-[-0.03em] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
          {report.host}
        </h1>
        <p className="mt-4 font-ui text-[0.8rem] text-grey">Checked {when} · Homepage · Mobile and desktop</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#full-report" className={`group ${pillLine}`}><span className="text-ink transition-colors duration-300 group-hover:text-white">Email me the full report</span></a>
          <Link href="/book?from=checker" onClick={() => track("checker_book_click", { place: "report_top" })} className={pillDark}>
            <span className="text-white">Book a discovery call →</span>
          </Link>
        </div>
      </section>

      {/* Overall */}
      <section className="mx-auto grid max-w-[1240px] items-center gap-10 px-6 py-10 md:grid-cols-[minmax(240px,320px)_1fr] md:gap-[72px] md:px-10 md:py-16">
        <ScoreRing score={report.overall} />
        <div>
          <div className={eyebrow}>Overall</div>
          <h2 className="mt-3 text-[clamp(1.75rem,4vw,2.5rem)] font-light leading-tight tracking-[-0.02em]">{report.headline}</h2>
          <p className="mt-3.5 max-w-[620px] text-base leading-relaxed text-[#3a362e]">{report.summary}</p>
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
            {([["pass", "passed"], ["issue", "issues found"], ["not_run", "couldn’t run"], ["manual", "need a person"]] as const).map(([k, label]) => (
              <div key={k} className="flex items-baseline gap-2">
                <dt className="sr-only">{label}</dt>
                <dd className="m-0 text-[1.75rem] font-light tabular-nums">{report.counts[k]}</dd>
                <span aria-hidden="true" className="font-ui text-[0.8rem] text-grey">{label}</span>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-[1240px] px-6 pb-16 md:px-10">
        <ul className="grid grid-cols-1 gap-x-8 gap-y-8 border-t border-ink pt-8 sm:grid-cols-2 lg:grid-cols-5">
          {report.categories.map((c) => (
            <li key={c.id}>
              <div className="text-[0.95rem]">{c.title}</div>
              <div className="mt-2 text-[2.5rem] font-light leading-none tabular-nums">
                {c.score ?? (c.id === "ux" ? <span className="text-[1.5rem]">Partly</span> : <span className="text-[1.5rem] text-grey">n/a</span>)}
              </div>
              <div className="mt-2 font-ui text-[0.75rem] leading-snug text-grey">{c.note}</div>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-[760px] font-ui text-[0.75rem] leading-relaxed text-grey">{SCORE_NOTE}</p>
      </section>

      {/* Strengths & weaknesses */}
      {(report.strengths.length > 0 || report.weaknesses.length > 0) && (
        <section className="mx-auto grid max-w-[1240px] gap-12 px-6 pb-20 md:grid-cols-2 md:px-10">
          {[["What’s working", report.strengths], ["What’s holding it back", report.weaknesses]].map(([title, items]) => (
            <div key={title as string}>
              <h2 className="text-[1.5rem] font-light tracking-[-0.01em]">{title as string}</h2>
              {(items as string[]).length ? (
                <ul className="mt-5 space-y-3">
                  {(items as string[]).map((s) => (
                    <li key={s} className="flex gap-3 text-[0.95rem] leading-relaxed">
                      <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-ink" />
                      {s}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 text-[0.95rem] text-grey">Nothing major stood out.</p>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Core Web Vitals */}
      <section className="mx-auto max-w-[1240px] px-6 pb-20 md:px-10">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-[clamp(1.6rem,3vw,2.25rem)] font-light tracking-[-0.02em]">Core Web Vitals</h2>
          <p className="font-ui text-[0.75rem] text-grey">
            Real visitors: Chrome data, last 28 days{report.vitalsFromOrigin ? " (whole site)" : ""} · Test: Lighthouse, this check
          </p>
        </div>
        <div className="mt-8 space-y-8">
          {report.vitals.map((v) => (
            <div key={v.id} className="grid gap-5 md:grid-cols-[220px_1fr]">
              <div>
                <div className="font-ui text-[0.75rem] font-bold tracking-[0.12em]">{v.id}</div>
                <div className="mt-1 text-[0.9rem] leading-snug text-grey">{v.label.split(": ")[1]}</div>
              </div>
              <div className="flex flex-wrap gap-x-10 gap-y-4">
                <VitalCell label="Real visitors" v={v.field} />
                <VitalCell label="Test · mobile" v={v.labMobile} />
                <VitalCell label="Test · desktop" v={v.labDesktop} />
                <div>
                  <div className="font-ui text-[0.62rem] uppercase tracking-[0.18em] text-grey">Good is</div>
                  <div className="mt-1.5 text-[1.05rem]">{v.goodIs}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
        {!hasField && (
          <p className="mt-8 max-w-[680px] font-ui text-[0.75rem] leading-relaxed text-grey">
            Google doesn’t have enough real-visitor data for this site yet, which is normal for smaller sites. The test columns still apply.
          </p>
        )}
      </section>

      {/* What to fix */}
      <section className="mx-auto max-w-[1240px] px-6 pb-20 md:px-10">
        <h2 className="text-[clamp(1.6rem,3vw,2.25rem)] font-light tracking-[-0.02em]">What to fix, in order</h2>
        {issues.length === 0 ? (
          <p className="mt-6 text-grey">No issues found in the automated checks. Keep an eye on the “needs a person” list below.</p>
        ) : (
          <>
            <ol className="mt-8 space-y-10">
              {visible.map((c) => (
                <li key={c.id} className="grid gap-3 md:grid-cols-[120px_1fr] md:gap-8">
                  <div>{c.priority && <PriorityTag p={c.priority} />}</div>
                  <div className="max-w-[760px]">
                    <h3 className="text-[1.2rem] leading-snug">{c.title}</h3>
                    <div className="mt-1.5 font-ui text-[0.68rem] uppercase tracking-[0.16em] text-grey">
                      {CATEGORY_TITLES[c.category]}
                      {c.ref ? ` · ${c.ref}` : ""} · {c.source}
                    </div>
                    {c.detail && <p className="mt-3 text-[0.95rem] leading-relaxed text-[#3a362e]">{c.detail}</p>}
                    {c.recommendation && (
                      <p className="mt-2 text-[0.95rem] leading-relaxed">
                        <strong className="font-bold">Recommended:</strong> {c.recommendation}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            {issues.length > visible.length && (
              <button type="button" onClick={() => setShowAll(true)} className={`${pillLine} mt-10`}>
                Show all {issues.length} issues
              </button>
            )}
          </>
        )}
      </section>

      {/* Couldn't run / needs a person */}
      <section className="mx-auto grid max-w-[1240px] gap-12 px-6 pb-20 md:grid-cols-2 md:px-10">
        <div>
          <h2 className="text-[1.5rem] font-light">Couldn’t run</h2>
          {notRun.length ? (
            <ul className="mt-5 space-y-4">
              {notRun.map((c) => (
                <li key={c.id} className="text-[0.95rem] leading-relaxed">
                  <strong className="font-bold">{c.title}:</strong> <span className="text-[#3a362e]">{c.detail}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-[0.95rem] text-grey">Every automated check ran.</p>
          )}
        </div>
        <div>
          <h2 className="text-[1.5rem] font-light">Needs a person to judge</h2>
          <ul className="mt-5 space-y-3">
            {manual.map((c) => (
              <li key={c.id} className="flex gap-3 text-[0.95rem] leading-relaxed">
                <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-ink" />
                {c.title}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* PDF by email */}
      <section id="full-report" className="scroll-mt-24 border-t border-rule">
        <div className="mx-auto max-w-[1240px] px-6 py-20 md:px-10">
          <EmailReportForm report={report} signed={signed} issueCount={issues.length} />
        </div>
      </section>

      {/* Let's talk */}
      <section className="bg-charcoal text-white">
        <div className="mx-auto max-w-[1240px] px-6 py-20 md:px-10 md:py-24">
          <div className="font-ui text-[0.7rem] uppercase tracking-[0.22em] text-[#b8b2a6]">Want to improve your website?</div>
          <h2 className="mt-4 text-[clamp(2.25rem,5vw,3.5rem)] font-light tracking-[-0.03em]">Let’s talk.</h2>
          <p className="mt-4 max-w-[560px] text-[1.05rem] leading-relaxed text-[#e0d9cb]">
            Bring this report to a free 30-minute call with Jessica, noova’s founder. We’ll help you decide what to tackle first, whether or not you work with us.
          </p>
          <Link
            href="/book?from=checker"
            onClick={() => track("checker_book_click", { place: "report_band" })}
            className="mt-8 inline-flex h-12 items-center whitespace-nowrap rounded-full bg-white px-7 font-ui text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink shadow-[0_10px_30px_-12px_rgba(10,9,7,0.6)] transition-opacity duration-300 hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <span className="text-ink">Book a discovery call →</span>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-6 py-12 md:px-10">
        <p className="max-w-[860px] font-ui text-[0.75rem] leading-relaxed text-grey">
          <strong className="font-bold text-ink">About this report.</strong> {DISCLAIMER}
        </p>
        <button type="button" onClick={onAgain} className={`${pillLine} mt-8`}>
          Check another website
        </button>
      </section>
    </article>
  );
}
