/**
 * The Website Performance Checker's report shape. Shared by the server (which
 * builds it), the results page and the PDF. Everything in it describes a
 * public website; it never holds anything about the visitor.
 */

export type CategoryId = "performance" | "seo" | "accessibility" | "technical" | "ux";

export type Priority = "critical" | "high" | "medium" | "low";

/** Every check ends in exactly one of these, and the report says which. */
export type CheckStatus = "pass" | "issue" | "not_run" | "manual";

export type Check = {
  id: string;
  category: CategoryId;
  title: string;
  status: CheckStatus;
  /** Only for issues. */
  priority?: Priority;
  /** What we found, in plain words. */
  detail?: string;
  /** What to do about it. Issues only. */
  recommendation?: string;
  /** Where the result came from, e.g. "Lighthouse (mobile)" or "Page scan". */
  source: string;
  /** Standard reference, e.g. "WCAG 1.1.1" or "LCP". */
  ref?: string;
};

export type VitalRating = "good" | "needs work" | "poor";

export type Vital = {
  id: "LCP" | "INP" | "CLS";
  label: string;
  goodIs: string;
  /** Chrome UX Report (real visitors, last 28 days). Null when Google has too little data. */
  field: { value: string; rating: VitalRating } | null;
  /** Lighthouse lab test. INP has no lab value. */
  labMobile: { value: string; rating: VitalRating } | null;
  labDesktop: { value: string; rating: VitalRating } | null;
};

export type CategoryResult = {
  id: CategoryId;
  title: string;
  /** 0–100, or null when it couldn't be measured (and always null for UX). */
  score: number | null;
  /** e.g. "Mobile 41 · Desktop 82" or "3 issues · automated checks only". */
  note: string;
};

export type Report = {
  v: 1;
  url: string;
  /** Hostname shown as the report's title. */
  host: string;
  checkedAt: string;
  overall: number | null;
  headline: string;
  summary: string;
  categories: CategoryResult[];
  vitals: Vital[];
  /** True when real-visitor data came from the whole site rather than this page. */
  vitalsFromOrigin: boolean;
  checks: Check[];
  strengths: string[];
  weaknesses: string[];
  counts: { pass: number; issue: number; not_run: number; manual: number };
};

/** Progress events streamed to the browser while the check runs. */
export type Step = "page" | "seo" | "security" | "mobile" | "desktop" | "accessibility" | "links";

export type StreamEvent =
  | { type: "step"; step: Step; state: "done" | "failed" }
  | { type: "report"; report: Report; signed: string }
  | { type: "error"; code: "invalid" | "blocked" | "unreachable" | "limit" | "busy"; message: string };

export const CATEGORY_TITLES: Record<CategoryId, string> = {
  performance: "Performance",
  seo: "Search visibility",
  accessibility: "Accessibility",
  technical: "Technical health",
  ux: "User experience",
};

export const PRIORITY_ORDER: Record<Priority, number> = { critical: 0, high: 1, medium: 2, low: 3 };
