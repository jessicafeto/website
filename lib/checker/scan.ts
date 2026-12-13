import "server-only";
import { parse, type HTMLElement } from "node-html-parser";
import { safeFetch, parsePublicUrl, type SafeResponse } from "./safe-fetch";
import type { Check } from "./types";

/**
 * Our own checks on the page's HTML, response headers, robots.txt, sitemap
 * and links: the things Lighthouse doesn't look at, or looks at too briefly.
 * Each one is a plain fact about the page (present or not, length, status
 * code), never a guess.
 */

const SCAN = "Page scan";

const issue = (c: Omit<Check, "status" | "source"> & { source?: string }): Check => ({ status: "issue", source: SCAN, ...c });
const pass = (c: Omit<Check, "status" | "source" | "priority" | "recommendation"> & { source?: string }): Check => ({ status: "pass", source: SCAN, ...c });
const notRun = (c: Omit<Check, "status" | "source" | "priority" | "recommendation"> & { source?: string }): Check => ({ status: "not_run", source: SCAN, ...c });

const text = (el: HTMLElement | null | undefined) => (el?.text ?? "").replace(/\s+/g, " ").trim();
const attr = (root: HTMLElement, sel: string, name = "content") => (root.querySelector(sel)?.getAttribute(name) ?? "").trim();

export type PageFetch = { res: SafeResponse; root: HTMLElement; finalUrl: URL };

export async function fetchPage(url: URL): Promise<PageFetch> {
  const res = await safeFetch(url, { timeoutMs: 12_000 });
  const root = parse(res.body, { lowerCaseTagName: true, comment: false });
  return { res, root, finalUrl: new URL(res.url) };
}

export function seoChecks({ root, res }: PageFetch): Check[] {
  const out: Check[] = [];
  const cat = "seo" as const;

  const title = text(root.querySelector("title"));
  if (!title)
    out.push(issue({ id: "title", category: cat, priority: "high", title: "Page title is missing", detail: "There's no <title> tag, so search results have to make one up.", recommendation: "Add a title of 30–60 characters that says what you do and where, e.g. “Brand photographer in Leeds · Studio Name”." }));
  else if (title.length < 15 || title.length > 65)
    out.push(issue({ id: "title", category: cat, priority: "medium", title: title.length < 15 ? "Page title is very short" : "Page title is long", detail: `“${title.slice(0, 90)}” is ${title.length} characters. Google usually shows about 50–60.`, recommendation: "Rewrite it to 30–60 characters, most important words first." }));
  else out.push(pass({ id: "title", category: cat, title: "Page title", detail: `“${title}” (${title.length} characters)` }));

  const desc = attr(root, 'meta[name="description"]');
  if (!desc)
    out.push(issue({ id: "meta-description", category: cat, priority: "medium", title: "Meta description is missing", detail: "Search engines will pick a random sentence from the page to show under your link.", recommendation: "Add a 120–160 character description that sells the click: what you offer, who for, and a reason to visit." }));
  else if (desc.length < 50 || desc.length > 170)
    out.push(issue({ id: "meta-description", category: cat, priority: "low", title: desc.length < 50 ? "Meta description is short" : "Meta description is long", detail: `It's ${desc.length} characters; about 120–160 fits search results best.`, recommendation: "Rewrite it to roughly 120–160 characters." }));
  else out.push(pass({ id: "meta-description", category: cat, title: "Meta description", detail: `${desc.length} characters` }));

  const h1s = root.querySelectorAll("h1").map(text).filter(Boolean);
  if (h1s.length === 0)
    out.push(issue({ id: "h1", category: cat, priority: "medium", title: "No main heading (H1)", detail: "The page has no H1, so search engines and screen readers have no clear headline to go on.", recommendation: "Give the page one H1 that says what it's about, in words your clients would search for." }));
  else if (h1s.length > 1)
    out.push(issue({ id: "h1", category: cat, priority: "low", title: "More than one main heading (H1)", detail: `Found ${h1s.length} H1 headings.`, recommendation: "Keep one H1 for the page's main topic and turn the others into H2s." }));
  else out.push(pass({ id: "h1", category: cat, title: "One main heading (H1)", detail: `“${h1s[0].slice(0, 90)}”` }));

  const robotsMeta = attr(root, 'meta[name="robots"]').toLowerCase() + " " + String(res.headers["x-robots-tag"] ?? "").toLowerCase();
  if (/noindex/.test(robotsMeta))
    out.push(issue({ id: "noindex", category: cat, priority: "critical", title: "The page asks search engines not to list it", detail: "A “noindex” instruction was found, so this page won't appear in Google at all.", recommendation: "If this page should be found, remove “noindex” from the robots meta tag or X-Robots-Tag header now." }));
  else out.push(pass({ id: "noindex", category: cat, title: "Search engines may list this page" }));

  const canonical = attr(root, 'link[rel="canonical"]', "href");
  if (!canonical)
    out.push(issue({ id: "canonical", category: cat, priority: "low", title: "No canonical link", detail: "Without one, search engines may treat versions of this address (with and without www, with tracking codes) as duplicates.", recommendation: "Add <link rel=\"canonical\"> pointing to the page's preferred address." }));
  else out.push(pass({ id: "canonical", category: cat, title: "Canonical link", detail: canonical.slice(0, 120) }));

  const lang = root.querySelector("html")?.getAttribute("lang");
  if (!lang)
    out.push(issue({ id: "lang", category: "accessibility", priority: "medium", ref: "WCAG 3.1.1", title: "Page language isn't set", detail: "The <html> tag has no lang attribute, so screen readers may read it in the wrong accent.", recommendation: "Add lang=\"en-GB\" (or your language) to the <html> tag." }));

  const ogTitle = attr(root, 'meta[property="og:title"]');
  const ogImage = attr(root, 'meta[property="og:image"]');
  if (!ogTitle || !ogImage)
    out.push(issue({ id: "open-graph", category: cat, priority: "low", title: "Link previews are incomplete", detail: `Missing ${[!ogTitle && "og:title", !ogImage && "og:image"].filter(Boolean).join(" and ")}, so links shared on WhatsApp, LinkedIn or iMessage show without a proper title or picture.`, recommendation: "Add Open Graph tags with a title, description and a 1200×630 image." }));
  else out.push(pass({ id: "open-graph", category: cat, title: "Link preview tags (Open Graph)" }));

  const jsonLd = root.querySelectorAll('script[type="application/ld+json"]').length;
  if (!jsonLd)
    out.push(issue({ id: "structured-data", category: cat, priority: "low", title: "No structured data", detail: "No schema.org data was found, so Google gets no machine-readable facts about your business.", recommendation: "Add LocalBusiness or Organization structured data with your name, address, contact details and links." }));
  else out.push(pass({ id: "structured-data", category: cat, title: "Structured data", detail: `${jsonLd} block${jsonLd > 1 ? "s" : ""} found` }));

  if (!root.querySelector('meta[name="viewport"]'))
    out.push(issue({ id: "viewport", category: "ux", priority: "critical", title: "Not set up for phones", detail: "There's no viewport meta tag, so phones show a shrunken desktop page.", recommendation: "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"> and check the layout on a phone." }));
  else out.push(pass({ id: "viewport", category: "ux", title: "Set up for phones (viewport)" }));

  const imgs = root.querySelectorAll("img");
  const noAlt = imgs.filter((i) => i.getAttribute("alt") === undefined).length;
  if (imgs.length && noAlt)
    out.push(issue({ id: "img-alt", category: "accessibility", priority: noAlt > 5 ? "high" : "medium", ref: "WCAG 1.1.1", title: "Images without alt text", detail: `${noAlt} of ${imgs.length} images in the page's HTML have no alt attribute.`, recommendation: "Describe each meaningful image in a few words; give purely decorative ones alt=\"\"." }));

  return out;
}

export async function technicalChecks(page: PageFetch, input: URL): Promise<Check[]> {
  const out: Check[] = [];
  const cat = "technical" as const;
  const { res, finalUrl, root } = page;

  if (res.status >= 400)
    out.push(issue({ id: "status", category: cat, priority: "critical", title: `The page returns an error (${res.status})`, detail: `The server answered ${res.status} instead of showing the page.`, recommendation: "Fix the page or the server so the address returns 200 OK." }));
  else out.push(pass({ id: "status", category: cat, title: "The page loads (HTTP 200)" }));

  if (finalUrl.protocol !== "https:")
    out.push(issue({ id: "https", category: cat, priority: "critical", title: "Not secure (no HTTPS)", detail: "The site loads over plain http, so browsers mark it “Not secure”.", recommendation: "Turn on an SSL certificate (most hosts do this for free) and redirect http to https." }));
  else out.push(pass({ id: "https", category: cat, title: "Secure connection (HTTPS)" }));

  if (res.chain.length > 3)
    out.push(issue({ id: "redirects", category: cat, priority: "medium", title: "Long redirect chain", detail: `It took ${res.chain.length - 1} redirects to reach the page, which adds delay on every visit.`, recommendation: `Link straight to ${finalUrl.origin}${finalUrl.pathname} and make old addresses redirect there in one step.` }));

  // Does the http version redirect to https?
  if (finalUrl.protocol === "https:") {
    try {
      const http = new URL(finalUrl.toString());
      http.protocol = "http:";
      const r = await safeFetch(http, { method: "HEAD", timeoutMs: 6_000 });
      if (new URL(r.url).protocol !== "https:")
        out.push(issue({ id: "http-redirect", category: cat, priority: "high", title: "The http address doesn't redirect to https", detail: "Visitors who type the address without https stay on the insecure version.", recommendation: "Add a permanent (301) redirect from http to https." }));
      else out.push(pass({ id: "http-redirect", category: cat, title: "http redirects to https" }));
    } catch {
      out.push(notRun({ id: "http-redirect", category: cat, title: "http to https redirect", detail: "The http version didn't answer, so we couldn't test it." }));
    }
  }

  const h = res.headers;
  if (finalUrl.protocol === "https:" && !h["strict-transport-security"])
    out.push(issue({ id: "hsts", category: cat, priority: "low", title: "No HSTS security header", detail: "Browsers aren't told to always use https for this site.", recommendation: "Add a Strict-Transport-Security header (your host or CDN usually has a switch for it)." }));
  if (!h["x-content-type-options"])
    out.push(issue({ id: "nosniff", category: cat, priority: "low", title: "Missing X-Content-Type-Options header", detail: "A basic protection against browsers misreading file types is off.", recommendation: "Add the header X-Content-Type-Options: nosniff." }));
  else out.push(pass({ id: "nosniff", category: cat, title: "X-Content-Type-Options header" }));

  const enc = String(h["content-encoding"] ?? "");
  if (!/gzip|br|zstd|deflate/.test(enc))
    out.push(issue({ id: "compression", category: "performance", priority: "medium", title: "Page isn't compressed", detail: "The HTML was sent uncompressed, so it takes longer to download.", recommendation: "Turn on gzip or Brotli compression on your host or CDN." }));
  else out.push(pass({ id: "compression", category: "performance", title: "Compression on", detail: enc }));

  if (finalUrl.protocol === "https:") {
    const mixed = root
      .querySelectorAll("img[src], script[src], iframe[src], link[rel=stylesheet][href], source[src], video[src], audio[src]")
      .map((e) => e.getAttribute("src") ?? e.getAttribute("href") ?? "")
      .filter((s) => /^http:\/\//i.test(s));
    if (mixed.length)
      out.push(issue({ id: "mixed-content", category: cat, priority: "high", title: "Insecure files on a secure page", detail: `${mixed.length} file${mixed.length > 1 ? "s load" : " loads"} over http, e.g. ${mixed[0].slice(0, 80)}. Browsers block or warn about these.`, recommendation: "Change those addresses to https." }));
  }

  // robots.txt and sitemap
  const origin = finalUrl.origin;
  let sitemapUrls: string[] = [];
  try {
    const r = await safeFetch(new URL("/robots.txt", origin), { timeoutMs: 6_000, maxBytes: 200_000 });
    if (r.status === 200 && !/<html/i.test(r.body.slice(0, 500))) {
      sitemapUrls = [...r.body.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1]);
      const blocksAll = /user-agent:\s*\*\s*[\r\n]+(?:[^\r\n]*[\r\n]+)*?\s*disallow:\s*\/\s*$/im.test(r.body);
      if (blocksAll)
        out.push(issue({ id: "robots-txt", category: "seo", priority: "critical", title: "robots.txt blocks the whole site", detail: "A “Disallow: /” rule for all crawlers was found.", recommendation: "Remove “Disallow: /” unless you really want the site hidden from search engines." }));
      else out.push(pass({ id: "robots-txt", category: "seo", title: "robots.txt" }));
    } else
      out.push(issue({ id: "robots-txt", category: "seo", priority: "low", title: "No robots.txt file", detail: `${origin}/robots.txt returned ${r.status}.`, recommendation: "Add a robots.txt that allows crawling and points to your sitemap." }));
  } catch {
    out.push(notRun({ id: "robots-txt", category: "seo", title: "robots.txt", detail: "The file didn't answer in time." }));
  }
  try {
    const target = parsePublicUrl(sitemapUrls[0] ?? `${origin}/sitemap.xml`);
    const r = target ? await safeFetch(target, { timeoutMs: 6_000, maxBytes: 300_000 }) : null;
    if (r && r.status === 200 && /<(urlset|sitemapindex)/i.test(r.body))
      out.push(pass({ id: "sitemap", category: "seo", title: "XML sitemap", detail: new URL(r.url).pathname }));
    else
      out.push(issue({ id: "sitemap", category: "seo", priority: "medium", title: "No XML sitemap found", detail: "We couldn't find a sitemap at /sitemap.xml or in robots.txt.", recommendation: "Create a sitemap (most website builders do it automatically), list it in robots.txt and submit it in Google Search Console." }));
  } catch {
    out.push(notRun({ id: "sitemap", category: "seo", title: "XML sitemap", detail: "The sitemap didn't answer in time." }));
  }

  if (!root.querySelector('link[rel~="icon"]'))
    out.push(issue({ id: "favicon", category: "ux", priority: "low", title: "No favicon declared", detail: "No icon is set for browser tabs and bookmarks.", recommendation: "Add a favicon in your logo's mark." }));

  void input;
  return out;
}

/** Check up to 20 links on the page for errors. */
export async function linkChecks({ root, finalUrl }: PageFetch): Promise<Check[]> {
  const seen = new Set<string>();
  const links: URL[] = [];
  for (const a of root.querySelectorAll("a[href]")) {
    const href = (a.getAttribute("href") ?? "").trim();
    if (!href || /^(#|mailto:|tel:|javascript:|sms:|whatsapp:)/i.test(href)) continue;
    let u: URL | null = null;
    try {
      u = parsePublicUrl(new URL(href, finalUrl).toString());
    } catch {
      continue;
    }
    if (!u) continue;
    const key = u.origin + u.pathname + u.search;
    if (seen.has(key) || key === finalUrl.origin + finalUrl.pathname + finalUrl.search) continue;
    seen.add(key);
    links.push(u);
    if (links.length >= 20) break;
  }
  if (!links.length) return [notRun({ id: "links", category: "technical", title: "Broken links", detail: "No links were found in the page's HTML to test." })];

  const results = await Promise.all(
    links.map(async (u) => {
      try {
        let r = await safeFetch(u, { method: "HEAD", timeoutMs: 6_000 });
        if (r.status === 405 || r.status === 403 || r.status === 501) r = await safeFetch(u, { timeoutMs: 6_000, maxBytes: 50_000 });
        return { u, status: r.status };
      } catch {
        return { u, status: 0 };
      }
    })
  );
  // 401/403/429 and timeouts usually mean "bots not welcome", not "broken": say so honestly.
  const broken = results.filter((r) => r.status === 404 || r.status === 410 || r.status >= 500);
  const unsure = results.filter((r) => r.status === 0 || r.status === 401 || r.status === 403 || r.status === 429);
  const out: Check[] = [];
  if (broken.length)
    out.push(issue({ id: "links", category: "technical", priority: broken.length > 2 ? "high" : "medium", title: `${broken.length} broken link${broken.length > 1 ? "s" : ""}`, detail: broken.slice(0, 5).map((b) => `${b.u.toString().slice(0, 90)} (${b.status})`).join(" · "), recommendation: "Update or remove these links, or redirect the old addresses to the right pages." }));
  else out.push(pass({ id: "links", category: "technical", title: "No broken links", detail: `${results.length - unsure.length} of the first ${results.length} links checked` }));
  if (unsure.length)
    out.push(notRun({ id: "links-unsure", category: "technical", title: `${unsure.length} link${unsure.length > 1 ? "s" : ""} couldn't be checked`, detail: "Those sites refused automated checks or didn't answer in time; they may well be fine." }));
  return out;
}
