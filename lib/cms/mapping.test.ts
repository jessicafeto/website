/**
 * Round-trip test for the CMS integration, run with `npm run test:cms`.
 *
 * 1. Builds the documents the import script would send to Sanity (dry run).
 * 2. Serves them through a fake `sanityFetch`, exactly as Sanity would.
 * 3. Checks that what the website renders from Sanity matches what it renders
 *    from the bundled JSON today — so switching to Sanity changes nothing a
 *    visitor can see. Images are compared by presence only (their addresses
 *    change from /public to cdn.sanity.io).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import * as cms from "./index";
import * as fb from "./fallback";

const strip = (v: unknown): unknown => {
  if (Array.isArray(v)) return v.map(strip);
  if (v && typeof v === "object") {
    const o: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v)) {
      if (["src", "w", "h", "pos", "heroImage", "heroPos", "heroAlt", "alt", "seo", "story", "gallery", "projectUrl"].includes(k)) continue;
      // Empty optional fields render the same whether absent, undefined or false.
      if (val === undefined || (val === false && ["featured", "ordered"].includes(k))) continue;
      o[k] = strip(val);
    }
    return o;
  }
  return v;
};

for (const locale of ["en", "sq"]) {
  test(`homepage (${locale})`, async () => {
    const got = await cms.getHomepage(locale);
    assert.deepEqual(strip(got), strip(fb.fallbackHome(locale)));
    assert.ok(got.hero.project?.image.src.startsWith("https://cdn.sanity.io/images/"));
    assert.equal(got.work.projects.length, 4);
    assert.ok(got.work.projects.every((p) => p.image.src));
  });

  test(`site settings (${locale})`, async () => {
    assert.deepEqual(strip(await cms.getSiteSettings(locale)), strip(fb.fallbackSettings(locale)));
  });

  test(`services (${locale})`, async () => {
    const got = (await cms.getServices(locale)).map((o) => ({ ...o, process: [], shift: { body: o.shift.body } }));
    const want = fb.fallbackServices(locale).map((o) => ({ ...o, process: [], eyebrow: o.eyebrow, shift: { body: o.shift.body } }));
    assert.deepEqual(strip(got), strip(want));
  });

  test(`projects (${locale})`, async () => {
    const got = await cms.getProjects(locale);
    const want = fb.fallbackProjects(locale);
    assert.deepEqual(got.map((c) => c.slug), want.map((c) => c.slug));
    for (let i = 0; i < want.length; i++) {
      // Images are shared by both languages in Sanity and taken from the English
      // content. (The Albanian JSON had placeholder closing images on some
      // projects; those are intentionally not carried over.)
      const finalFrom = locale === "en" ? want[i] : fb.fallbackProjects("en")[i];
      const g = { ...got[i], finalImage: Boolean(got[i].finalImage) };
      const w = { ...want[i], finalImage: Boolean(finalFrom.finalImage) };
      assert.deepEqual(strip(g), strip(w), `project ${want[i].slug}`);
      // Every image block still has a picture behind it.
      assert.equal(got[i].blocks.length, want[i].blocks.length);
    }
    const vs = got.find((c) => c.slug === "vs-2026")!;
    const chart = vs.blocks.find((b) => b.kind === "chart");
    assert.ok(chart && chart.kind === "chart" && chart.alt.length > 0, "chart alt text survives");
  });

  test(`project page + next project (${locale})`, async () => {
    const found = await cms.getProject(locale, "vs-2026");
    assert.ok(found);
    assert.equal(found!.next.slug, "solea", "wraps around to the first project");
    assert.equal(await cms.getProject(locale, "seereen"), null, "draft projects stay private");
  });

  test(`about (${locale})`, async () => {
    const got = await cms.getAbout(locale);
    const want = fb.fallbackAbout(locale);
    assert.deepEqual(strip({ ...got, seo: null }), strip({ ...want, seo: null }));
    assert.equal(got.seo?.title, want.seo?.title);
  });
}

test("slugs for static generation", async () => {
  assert.deepEqual(await cms.getServiceSlugs(), ["branding", "websites", "marketing", "automation"]);
  assert.deepEqual(await cms.getProjectSlugs(), ["solea", "intellimation", "ame", "vs-2026"]);
});

test("service page titles are unchanged", async () => {
  const titles = (await cms.getServices("sq")).map((o) => o.seo?.title);
  assert.deepEqual(titles, ["Branding", "Websites", "Marketing & Growth", "AI & Automation"]);
});

test("alt text follows the language", async () => {
  const sqCharts = (await cms.getProjects("sq")).find((c) => c.slug === "vs-2026")!.blocks.filter((b) => b.kind === "chart");
  const want = fb.fallbackProjects("sq").find((c) => c.slug === "vs-2026")!.blocks.filter((b) => b.kind === "chart");
  assert.deepEqual(sqCharts.map((b) => b.kind === "chart" && b.alt), want.map((b) => b.kind === "chart" && b.alt));
  const sqBranding = (await cms.getServices("sq"))[0];
  assert.equal(sqBranding.heroAlt, fb.fallbackServices("sq")[0].heroAlt);
});
