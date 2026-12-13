import "server-only";
import type { LhAudit, PsiResult } from "./pagespeed";
import {
  CATEGORY_TITLES,
  PRIORITY_ORDER,
  type CategoryId,
  type CategoryResult,
  type Check,
  type Priority,
  type Report,
  type Vital,
  type VitalRating,
} from "./types";

/**
 * Builds the visitor's report from Google's Lighthouse results and our own
 * page checks. The four scores are Lighthouse's own (mobile run); the overall
 * score is their plain average, and the report says so. User experience has
 * no score, because the parts that matter most need a person to judge.
 */

const METRIC_AUDITS = new Set([
  "first-contentful-paint", "largest-contentful-paint", "total-blocking-time",
  "cumulative-layout-shift", "speed-index", "interactive", "max-potential-fid",
]);
/** Lighthouse audits our own scan already reports in more detail. */
const COVERED = new Set([
  "document-title", "meta-description", "is-crawlable", "robots-txt", "canonical",
  "http-status-code", "is-on-https", "redirects-http", "viewport", "html-has-lang",
]);

/** Strip Lighthouse's markdown links and code ticks to plain words. */
export function plain(s = "") {
  return s
    .replace(/\[Learn[^\]]*\]\([^)]*\)\.?/gi, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

const savingsMs = (a: LhAudit) => a.details?.overallSavingsMs ?? 0;

function lighthouseChecks(psi: PsiResult): Check[] {
  const out: Check[] = [];
  const src = `Google Lighthouse (${psi.strategy})`;
  const get = (id: string) => psi.audits[id];
  const failing = (a: LhAudit | undefined) =>
    a && a.score !== null && a.score < 0.9 && !["manual", "notApplicable", "informative", "error"].includes(a.scoreDisplayMode);

  // Performance: opportunities and diagnostics, biggest savings first.
  const perf = psi.refs.performance
    .map((r) => get(r.id))
    .filter((a): a is LhAudit => Boolean(failing(a)) && !METRIC_AUDITS.has(a!.id))
    .sort((a, b) => savingsMs(b) - savingsMs(a) || (a.score ?? 0) - (b.score ?? 0))
    .slice(0, 8);
  for (const a of perf) {
    const s = savingsMs(a);
    const priority: Priority = s >= 2000 ? "high" : s >= 500 ? "medium" : (a.score ?? 1) < 0.5 ? "medium" : "low";
    out.push({ id: `lh-${a.id}`, category: "performance", status: "issue", priority, title: plain(a.title), detail: a.displayValue ? plain(a.displayValue) : undefined, recommendation: plain(a.description), source: src });
  }

  const group = (k: "seo" | "accessibility" | "best-practices", category: CategoryId) => {
    for (const r of psi.refs[k]) {
      const a = get(r.id);
      if (!a || COVERED.has(a.id)) continue;
      if (failing(a)) {
        const priority: Priority =
          k === "accessibility" ? (r.weight >= 10 ? "high" : r.weight >= 7 ? "medium" : "low")
          : k === "seo" ? "medium"
          : "low";
        out.push({ id: `lh-${a.id}`, category, status: "issue", priority, title: plain(a.title), detail: a.displayValue ? plain(a.displayValue) : undefined, recommendation: plain(a.description), source: src, ref: k === "accessibility" ? "WCAG" : undefined });
      } else if (a.score === 1 && r.weight > 0 && a.scoreDisplayMode === "binary") {
        out.push({ id: `lh-${a.id}`, category, status: "pass", title: plain(a.title), source: src });
      }
    }
  };
  group("seo", "seo");
  group("accessibility", "accessibility");
  group("best-practices", "technical");
  return out;
}

const MANUAL: Check[] = [
  { id: "m-offer", category: "ux", status: "manual", title: "Is it clear within five seconds what you offer and who it's for?", source: "Needs a person" },
  { id: "m-next-step", category: "ux", status: "manual", title: "Does every page have one obvious next step (book, buy, enquire)?", source: "Needs a person" },
  { id: "m-trust", category: "ux", status: "manual", title: "Are there reviews, client names or results near the point of decision?", source: "Needs a person" },
  { id: "m-brand", category: "ux", status: "manual", title: "Do the photos, words and colours feel like your brand, not a template?", source: "Needs a person" },
  { id: "m-keyboard", category: "accessibility", status: "manual", title: "Can someone use the whole site with a keyboard and a screen reader?", source: "Needs a person", ref: "WCAG 2.1.1" },
  { id: "m-forms", category: "ux", status: "manual", title: "Do your forms and checkout work end to end on a phone?", source: "Needs a person" },
];

function rate(id: Vital["id"], v: number): VitalRating {
  const [good, ok] = id === "LCP" ? [2500, 4000] : id === "INP" ? [200, 500] : [0.1, 0.25];
  return v <= good ? "good" : v <= ok ? "needs work" : "poor";
}
const fmt = (id: Vital["id"], v: number) =>
  id === "LCP" ? `${(v / 1000).toFixed(1)} s` : id === "INP" ? `${Math.round(v)} ms` : v.toFixed(2);
const CRUX: Record<string, VitalRating> = { FAST: "good", AVERAGE: "needs work", SLOW: "poor" };

function vitals(mobile: PsiResult | null, desktop: PsiResult | null): { list: Vital[]; fromOrigin: boolean } {
  const lab = (p: PsiResult | null, id: Vital["id"]) => {
    if (!p || id === "INP") return null;
    const a = p.audits[id === "LCP" ? "largest-contentful-paint" : "cumulative-layout-shift"];
    if (!a || typeof a.numericValue !== "number") return null;
    return { value: fmt(id, a.numericValue), rating: rate(id, a.numericValue) };
  };
  const f = mobile?.field ?? desktop?.field ?? null;
  const field = (id: Vital["id"]) => {
    const m = id === "LCP" ? f?.lcp : id === "INP" ? f?.inp : f?.cls;
    if (!m) return null;
    const v = id === "CLS" ? m.percentile / 100 : m.percentile;
    return { value: fmt(id, v), rating: CRUX[m.category] ?? rate(id, v) };
  };
  const meta: [Vital["id"], string, string][] = [
    ["LCP", "Largest Contentful Paint: how long the main content takes to appear", "2.5 s or less"],
    ["INP", "Interaction to Next Paint: how quickly the page reacts to a tap or click", "200 ms or less"],
    ["CLS", "Cumulative Layout Shift: how much the page jumps around while loading", "0.10 or less"],
  ];
  return {
    list: meta.map(([id, label, goodIs]) => ({ id, label, goodIs, field: field(id), labMobile: lab(mobile, id), labDesktop: lab(desktop, id) })),
    fromOrigin: Boolean(f?.fromOrigin),
  };
}

export function buildReport(input: {
  url: string;
  mobile: PsiResult | null;
  desktop: PsiResult | null;
  scanChecks: Check[];
  notes: Check[];
}): Report {
  const { mobile, desktop } = input;
  let checks = [...input.scanChecks, ...(mobile ? lighthouseChecks(mobile) : []), ...input.notes];

  // Lighthouse's image-alt check sees the finished page; prefer it over ours.
  if (checks.some((c) => c.id === "lh-image-alt")) checks = checks.filter((c) => c.id !== "img-alt");
  // One entry per id.
  const seen = new Set<string>();
  checks = checks.filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)));
  checks.push(...MANUAL);

  const issues = (cat: CategoryId) => checks.filter((c) => c.category === cat && c.status === "issue").length;
  const ms = mobile?.scores;
  const ds = desktop?.scores;
  const categories: CategoryResult[] = [
    { id: "performance", title: CATEGORY_TITLES.performance, score: ms?.performance ?? ds?.performance ?? null, note: ms || ds ? `Mobile ${ms?.performance ?? "n/a"} · Desktop ${ds?.performance ?? "n/a"}` : "Google's test didn't run" },
    { id: "seo", title: CATEGORY_TITLES.seo, score: ms?.seo ?? ds?.seo ?? null, note: `${issues("seo")} issue${issues("seo") === 1 ? "" : "s"} found` },
    { id: "accessibility", title: CATEGORY_TITLES.accessibility, score: ms?.accessibility ?? ds?.accessibility ?? null, note: "Automated checks only" },
    { id: "technical", title: CATEGORY_TITLES.technical, score: ms?.bestPractices ?? ds?.bestPractices ?? null, note: `${issues("technical")} issue${issues("technical") === 1 ? "" : "s"} found` },
    { id: "ux", title: CATEGORY_TITLES.ux, score: null, note: "Needs a person to judge" },
  ];
  const scored = categories.map((c) => c.score).filter((s): s is number => s !== null);
  const overall = scored.length >= 3 ? Math.round(scored.reduce((a, b) => a + b, 0) / scored.length) : null;

  checks.sort((a, b) => {
    const order = { issue: 0, not_run: 1, manual: 2, pass: 3 };
    if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
    return PRIORITY_ORDER[a.priority ?? "low"] - PRIORITY_ORDER[b.priority ?? "low"];
  });

  const strengthsByCat: Partial<Record<CategoryId, string>> = {
    performance: "Loads quickly, even on a phone",
    seo: "Search engines can read and list it well",
    accessibility: "Passes most automated accessibility checks",
    technical: "Follows modern web best practices",
  };
  const weakByCat: Partial<Record<CategoryId, string>> = {
    performance: "Slow to load on phones, where most visitors are",
    seo: "Search engines are missing basics they need to list it",
    accessibility: "Some visitors will struggle to use it",
    technical: "Technical problems Google can see",
  };
  const strengths = [
    ...categories.filter((c) => c.score !== null && c.score >= 90).map((c) => strengthsByCat[c.id]!),
    ...checks.filter((c) => c.status === "pass" && ["https", "sitemap", "structured-data", "open-graph", "links"].includes(c.id)).map((c) => c.title),
  ].slice(0, 5);
  const weaknesses = [
    ...categories.filter((c) => c.score !== null && c.score < 50).map((c) => weakByCat[c.id]!),
    ...checks.filter((c) => c.status === "issue" && (c.priority === "critical" || c.priority === "high")).map((c) => c.title),
  ].slice(0, 5);

  const counts = { pass: 0, issue: 0, not_run: 0, manual: 0 };
  for (const c of checks) counts[c.status]++;
  const urgent = checks.filter((c) => c.status === "issue" && c.priority === "critical").length;

  const headline =
    overall === null ? "Partial results"
    : overall >= 90 ? "Strong foundations"
    : overall >= 50 ? "Solid, with clear room to improve"
    : "Needs attention";
  const summary =
    overall === null
      ? "Google's tests didn't complete, so there's no overall score. The checks we could run are below."
      : `${counts.issue} thing${counts.issue === 1 ? "" : "s"} to fix${urgent ? `, ${urgent} of them urgent` : ""}. ${
          overall >= 90 ? "Keep an eye on the list below and re-check after big changes." : "Start with the critical and high items: they make the biggest difference."
        }`;

  const host = new URL(input.url).hostname.replace(/^www\./, "");
  const v = vitals(mobile, desktop);
  return {
    v: 1, url: input.url, host, checkedAt: new Date().toISOString(), overall, headline, summary,
    categories, vitals: v.list, vitalsFromOrigin: v.fromOrigin, checks, strengths, weaknesses, counts,
  };
}
