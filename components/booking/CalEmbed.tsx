"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/checker/analytics";

/**
 * Jessica's real availability, straight from Cal.com (event: jessicafeto/30min).
 * Cal.com reads her connected calendar, so only genuinely free times appear,
 * and a booking blocks the slot at once. Nothing here invents availability.
 *
 * If the embed can't load (blocked script, offline), the visitor still gets a
 * working link to the same booking page on Cal.com.
 */
export const CAL_LINK = "jessicafeto/30min";
const CAL_ORIGIN = "https://app.cal.com";

type CalFn = ((...args: unknown[]) => void) & { loaded?: boolean; ns?: Record<string, unknown>; q?: unknown[] };
declare global {
  interface Window {
    Cal?: CalFn;
  }
}

/** Cal.com's official loader snippet, unchanged in behaviour. */
function loadCal() {
  if (window.Cal) return window.Cal;
  /* eslint-disable */
  (function (C: any, A: string, L: string) {
    let p = function (a: any, ar: any) { a.q.push(ar); };
    let d = C.document;
    C.Cal = C.Cal || function () {
      let cal = C.Cal; let ar = arguments;
      if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; }
      if (ar[0] === L) { const api: any = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || [];
        if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); } else p(cal, ar); return; }
      p(cal, ar);
    };
  })(window, `${CAL_ORIGIN}/embed/embed.js`, "init");
  /* eslint-enable */
  return window.Cal!;
}

const SOURCES = new Set(["checker", "checker-pdf", "checker-email", "home", "services", "work", "menu"]);

export default function CalEmbed() {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // Where the visitor came from (/book?from=checker), passed to Cal.com and analytics.
    const from = new URLSearchParams(window.location.search).get("from") ?? "";
    const source = SOURCES.has(from) ? from : undefined;
    track("booking_page_view", { source: source ?? "direct" });
    const Cal = loadCal();
    Cal("init", "discovery", { origin: CAL_ORIGIN });
    const ns = (window.Cal!.ns as Record<string, CalFn>).discovery;
    ns("inline", {
      elementOrSelector: "#cal-inline",
      calLink: CAL_LINK,
      layout: "month_view",
      config: { layout: "month_view", theme: "light", ...(source ? { "metadata[source]": source } : {}) },
    });
    ns("ui", {
      theme: "light",
      hideEventTypeDetails: true,
      layout: "month_view",
      cssVarsPerTheme: { light: { "cal-brand": "#1a1917", "cal-brand-emphasis": "#3a362e", "cal-brand-text": "#ffffff" } },
    });
    ns("on", { action: "linkReady", callback: () => setReady(true) });
    ns("on", {
      action: "bookingSuccessfulV2",
      callback: () => track("booking_confirmed", { source: source ?? "direct" }),
    });
    const t = window.setTimeout(() => {
      if (!ref.current?.querySelector("iframe")) setFailed(true);
    }, 12_000);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div>
      <div className="relative">
        <div id="cal-inline" ref={ref} className="min-h-[640px] w-full overflow-hidden" aria-busy={!ready} />
        {!ready && !failed && (
          <p className="pointer-events-none absolute inset-x-0 top-24 text-center font-ui text-[0.8rem] text-grey" aria-live="polite">
            Loading Jessica’s calendar…
          </p>
        )}
      </div>
      {failed && (
        <p className="mt-4 text-[0.95rem] leading-relaxed text-[#3a362e]" role="status">
          The calendar didn’t load here (a browser extension may be blocking it).{" "}
          <a href={`https://cal.com/${CAL_LINK}`} className="underline underline-offset-2" target="_blank" rel="noopener">
            Open the booking page on Cal.com
          </a>{" "}
          instead; it shows the same times.
        </p>
      )}
      <noscript>
        <p>
          <a href={`https://cal.com/${CAL_LINK}`}>Choose a time on Cal.com</a>
        </p>
      </noscript>
    </div>
  );
}
