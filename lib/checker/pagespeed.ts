import "server-only";

/**
 * Google PageSpeed Insights API v5: Lighthouse lab tests run by Google on its
 * own servers, plus real-visitor data from the Chrome UX Report when Google
 * has enough of it. Every score the checker shows comes from here; we never
 * estimate one ourselves.
 *
 * Env: PAGESPEED_API_KEY (server only).
 */
const API = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";

export type Strategy = "mobile" | "desktop";

export type LhAudit = {
  id: string;
  title: string;
  description?: string;
  score: number | null;
  scoreDisplayMode: string;
  displayValue?: string;
  numericValue?: number;
  details?: { type?: string; overallSavingsMs?: number; items?: unknown[] };
};

type CruxMetric = { percentile: number; category: "FAST" | "AVERAGE" | "SLOW" };

export type PsiResult = {
  strategy: Strategy;
  scores: { performance: number | null; seo: number | null; accessibility: number | null; bestPractices: number | null };
  audits: Record<string, LhAudit>;
  /** Audit ids that make up each category, with their weight. */
  refs: Record<"performance" | "seo" | "accessibility" | "best-practices", { id: string; weight: number }[]>;
  field: { lcp?: CruxMetric; inp?: CruxMetric; cls?: CruxMetric; fromOrigin: boolean } | null;
  /** Lighthouse's own runtime warning, e.g. the page redirected or loaded slowly. */
  runWarnings: string[];
};

/** In development Google's keyless allowance is enough for testing; production needs the key. */
export function pagespeedConfigured() {
  return Boolean(process.env.PAGESPEED_API_KEY) || process.env.NODE_ENV !== "production";
}

const pct = (s: number | null | undefined) => (typeof s === "number" ? Math.round(s * 100) : null);

export async function runPageSpeed(url: string, strategy: Strategy, timeoutMs = 55_000): Promise<PsiResult> {
  const q = new URLSearchParams({ url, strategy, locale: "en-GB" });
  if (process.env.PAGESPEED_API_KEY) q.set("key", process.env.PAGESPEED_API_KEY);
  for (const c of ["performance", "seo", "accessibility", "best-practices"]) q.append("category", c);
  const res = await fetch(`${API}?${q}`, { signal: AbortSignal.timeout(timeoutMs), cache: "no-store" });
  const data = (await res.json().catch(() => ({}))) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!res.ok) {
    const msg: string = data?.error?.message ?? `HTTP ${res.status}`;
    // Never echo the request URL: it carries the key.
    throw new Error(`PageSpeed ${res.status}: ${msg.replace(/key=[^&\s]+/g, "key=…").slice(0, 200)}`);
  }
  const lh = data.lighthouseResult ?? {};
  const cats = lh.categories ?? {};
  const refsOf = (k: string) =>
    ((cats[k]?.auditRefs ?? []) as { id: string; weight: number }[]).map((r) => ({ id: r.id, weight: r.weight }));

  const exp = data.loadingExperience?.metrics ? data.loadingExperience : data.originLoadingExperience;
  const m = exp?.metrics;
  const field = m
    ? {
        lcp: m.LARGEST_CONTENTFUL_PAINT_MS,
        inp: m.INTERACTION_TO_NEXT_PAINT,
        cls: m.CUMULATIVE_LAYOUT_SHIFT_SCORE,
        fromOrigin: exp !== data.loadingExperience || Boolean(data.loadingExperience?.origin_fallback),
      }
    : null;

  return {
    strategy,
    scores: {
      performance: pct(cats.performance?.score),
      seo: pct(cats.seo?.score),
      accessibility: pct(cats.accessibility?.score),
      bestPractices: pct(cats["best-practices"]?.score),
    },
    audits: lh.audits ?? {},
    refs: {
      performance: refsOf("performance"),
      seo: refsOf("seo"),
      accessibility: refsOf("accessibility"),
      "best-practices": refsOf("best-practices"),
    },
    field: field && (field.lcp || field.inp || field.cls) ? field : null,
    runWarnings: ((lh.runWarnings ?? []) as string[]).slice(0, 3),
  };
}
