import { str, tooMany } from "@/lib/audit/lead";
import { BlockedUrlError, assertPublicHost, parsePublicUrl } from "@/lib/checker/safe-fetch";
import { fetchPage, linkChecks, seoChecks, technicalChecks, type PageFetch } from "@/lib/checker/scan";
import { pagespeedConfigured, runPageSpeed, type PsiResult } from "@/lib/checker/pagespeed";
import { buildReport } from "@/lib/checker/report";
import { signReport } from "@/lib/checker/sign";
import type { Check, Report, StreamEvent } from "@/lib/checker/types";

/**
 * POST /api/checker/run { url } — runs the Website Performance Checker.
 *
 * Streams newline-delimited JSON: a "step" event as each part finishes, then
 * the "report" (or an "error"). Nothing about the visitor is stored; the
 * address they checked is logged only as a hostname, for abuse monitoring.
 *
 * Limits: 5 checks per IP per 10 minutes (best effort, per instance), the same
 * address is served from a 15-minute cache, and all outbound requests go
 * through the SSRF-safe fetcher.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const cache = new Map<string, { at: number; report: Report }>();
const CACHE_MS = 15 * 60_000;

export async function POST(req: Request) {
  const enc = new TextEncoder();
  const once = (e: StreamEvent, status = 200) =>
    new Response(JSON.stringify(e) + "\n", { status, headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });

  if (Number(req.headers.get("content-length") ?? 0) > 2_000)
    return once({ type: "error", code: "invalid", message: "That request was too large." }, 413);
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return once({ type: "error", code: "invalid", message: "Please enter a website address." }, 400);
  }
  const url = parsePublicUrl(str(body.url, 400));
  if (!url)
    return once({ type: "error", code: "invalid", message: "That doesn't look like a public website address. Try something like yourbusiness.co.uk." }, 422);

  const cacheKey = url.host + url.pathname.replace(/\/$/, "") + url.search;
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_MS)
    return once({ type: "report", report: hit.report, signed: signReport(hit.report) });

  if (tooMany(req, 5))
    return once({ type: "error", code: "limit", message: "You've run five checks in the last ten minutes. Please wait a few minutes before the next one." }, 429);

  try {
    await assertPublicHost(url.hostname);
  } catch (e) {
    return e instanceof BlockedUrlError
      ? once({ type: "error", code: "blocked", message: "That address points to a private network, so we can't check it." }, 422)
      : once({ type: "error", code: "unreachable", message: `We couldn't find ${url.hostname}. Check the spelling, or that the site is live.` }, 422);
  }

  console.info(`[checker] run ${url.hostname}`);

  const stream = new ReadableStream({
    async start(controller) {
      const send = (e: StreamEvent) => controller.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      const notes: Check[] = [];

      // 1. Our own fetch of the page.
      let page: PageFetch | null = null;
      try {
        page = await fetchPage(url);
      } catch (e) {
        if (e instanceof BlockedUrlError) {
          send({ type: "error", code: "blocked", message: "That site redirects to a private network address, so we stopped." });
          return controller.close();
        }
      }
      if (!page) {
        send({ type: "error", code: "unreachable", message: `We couldn't load ${url.hostname} in time. It may be down, very slow, or blocking automated visits.` });
        return controller.close();
      }
      const turnedAway = [401, 403, 429, 503].includes(page.res.status);
      send({ type: "step", step: "page", state: turnedAway ? "failed" : "done" });
      const target = page.res.url;

      // 2. Everything else in parallel; report each part as it lands.
      const psi = (s: "mobile" | "desktop") =>
        pagespeedConfigured()
          ? runPageSpeed(target, s, 50_000).then(
              (r) => (send({ type: "step", step: s, state: "done" }), r),
              (e: Error) => (console.warn(`[checker] ${s} ${e.message}`), send({ type: "step", step: s, state: "failed" }), null)
            )
          : Promise.resolve((send({ type: "step", step: s, state: "failed" }), null as PsiResult | null));

      const scanPart = async (): Promise<Check[]> => {
        if (turnedAway) {
          send({ type: "step", step: "seo", state: "failed" });
          send({ type: "step", step: "security", state: "failed" });
          send({ type: "step", step: "links", state: "failed" });
          notes.push({ id: "turned-away", category: "technical", status: "not_run", source: "Page scan", title: "Our own page checks", detail: `The site answered our visit with status ${page.res.status} (it turns away automated visitors), so the title, links, headers and sitemap checks couldn't run. Google's tests below still did.` });
          return [];
        }
        const seo = seoChecks(page);
        send({ type: "step", step: "seo", state: "done" });
        const [tech, links] = await Promise.all([
          technicalChecks(page, url).then((r) => (send({ type: "step", step: "security", state: "done" }), r)),
          linkChecks(page).then((r) => (send({ type: "step", step: "links", state: "done" }), r)),
        ]);
        return [...seo, ...tech, ...links];
      };

      const [scan, mobile, desktop] = await Promise.all([scanPart(), psi("mobile"), psi("desktop")]);
      send({ type: "step", step: "accessibility", state: mobile ? "done" : "failed" });
      if (!mobile && !desktop)
        notes.push({ id: "psi", category: "performance", status: "not_run", source: "Google PageSpeed Insights", title: "Google's speed, SEO and accessibility tests", detail: pagespeedConfigured() ? "Google's test didn't finish for this site (it may be blocking Google or too slow to load). Scores are left blank rather than guessed." : "Google's tests aren't switched on yet." });
      else if (!mobile || !desktop)
        notes.push({ id: "psi-partial", category: "performance", status: "not_run", source: "Google PageSpeed Insights", title: `Google's ${mobile ? "desktop" : "mobile"} test`, detail: "This half of Google's test didn't finish, so only the other one is shown." });

      const report = buildReport({ url: target, mobile, desktop, scanChecks: scan, notes });
      cache.set(cacheKey, { at: Date.now(), report });
      if (cache.size > 200) cache.delete(cache.keys().next().value!);
      send({ type: "report", report, signed: signReport(report) });
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" },
  });
}
