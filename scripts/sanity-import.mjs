#!/usr/bin/env node
/**
 * One-off import: copies the website's current content (content/*.json,
 * messages/*.json and the images in /public) into Sanity, so the dashboard
 * starts with exactly what is live today.
 *
 *   npm run studio:import             # import (needs SANITY_API_WRITE_TOKEN in .env.local)
 *   npm run studio:import -- --dry-run   # build the documents only, no network
 *
 * Safe to re-run: documents have fixed IDs and are replaced, and Sanity
 * de-duplicates uploaded images. BUT re-running overwrites edits made in the
 * dashboard since the last import — only run it again on purpose.
 *
 * Projects that are currently live (solea, intellimation, ame, vs-2026) are
 * published; the paused ones (355, seereen, opa-taverne, her-club) are imported
 * as unpublished drafts, so they stay off the site until you publish them.
 */
import { readFileSync, writeFileSync, createReadStream, existsSync } from "node:fs";
import { basename, join } from "node:path";
import { randomUUID } from "node:crypto";
import { createClient } from "@sanity/client";

const ROOT = new URL("..", import.meta.url).pathname;
const DRY = process.argv.includes("--dry-run");
const read = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));

const enMsg = read("messages/en.json");
const sqMsg = read("messages/sq.json");
const casesEn = read("content/caseStudies.en.json");
const casesSq = read("content/caseStudies.sq.json");
const offersEn = read("content/offers.en.json");
const offersSq = read("content/offers.sq.json");

const LIVE_PROJECTS = ["solea", "intellimation", "ame", "vs-2026"];
/** Type of project (Sanity → Portfolio → Type of project). Anything not listed is client work. */
const KINDS = { ame: "concept", 355: "concept", "her-club": "concept", "vs-2026": "research" };
/** Only facts that are known. Mirrors FALLBACK_PROJECT_FACTS in lib/cms/fallback.ts. */
const FACTS = {
  solea: { location: ["London, United Kingdom", "Londër, Mbretëri e Bashkuar"] },
  intellimation: { year: "2025–present", location: ["London · New York", "Londër · Nju Jork"] },
  "vs-2026": { year: "2026" },
};
const SERVICE_ORDER = ["branding", "websites", "marketing", "automation"];
const SEO_TITLES = { branding: "Branding", websites: "Websites", marketing: "Marketing & Growth", automation: "AI & Automation" };

/* ── Sanity client ─────────────────────────────────────────────────────── */
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_WRITE_TOKEN;
if (!DRY && (!projectId || !token)) {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN (see docs/sanity-cms.md).");
  process.exit(1);
}
const client = DRY ? null : createClient({ projectId, dataset, token, apiVersion: "2025-10-01", useCdn: false });

/* ── Helpers ───────────────────────────────────────────────────────────── */
const key = () => randomUUID().replace(/-/g, "").slice(0, 12);
const ls = (en, sq) => ({ _type: "localeString", en: en ?? "", sq: sq ?? "" });
const lt = (en, sq) => ({ _type: "localeText", en: en ?? "", sq: sq ?? "" });
const ll = (en, sq) => ({ _type: "localeStringList", en: en ?? [], sq: sq ?? [] });
const item = (obj) => ({ _key: key(), ...obj });
const linkObj = (enLabel, sqLabel, href) => ({ _type: "link", label: ls(enLabel, sqLabel), href });
const ref = (id) => ({ _type: "reference", _ref: id, _key: key() });
const rank = (i) => `0|${String((i + 1) * 100000).padStart(6, "0")}:`;

const uploaded = new Map();
async function image(publicPath, alt) {
  if (!publicPath) return undefined;
  const file = join(ROOT, "public", decodeURIComponent(publicPath));
  if (!existsSync(file)) {
    console.warn(`  ! image not found, skipped: ${publicPath}`);
    return undefined;
  }
  let id = uploaded.get(file);
  if (!id) {
    if (DRY) {
      id = `image-dryrun${uploaded.size}-100x100-jpg`;
    } else {
      const asset = await client.assets.upload("image", createReadStream(file), { filename: basename(file) });
      id = asset._id;
      console.log(`  ↑ ${publicPath}`);
    }
    uploaded.set(file, id);
  }
  // alt: a string (English only; the Albanian site falls back to it) or [en, sq].
  const [en, sq] = Array.isArray(alt) ? alt : [alt, ""];
  return { _type: "image", asset: { _type: "reference", _ref: id }, ...(en ? { alt: ls(en, sq) } : {}) };
}

/* ── Case-study blocks → page sections (EN and SQ paired by position) ──── */
async function sections(blocksEn, blocksSq = []) {
  const out = [];
  for (let i = 0; i < blocksEn.length; i++) {
    const e = blocksEn[i];
    const s = blocksSq[i]?.kind === e.kind ? blocksSq[i] : {};
    switch (e.kind) {
      case "caption":
        out.push(item({ _type: "captionSection", label: ls(e.label, s.label), note: lt(e.note, s.note) }));
        break;
      case "findings":
        out.push(item({
          _type: "findingsSection",
          label: ls(e.label, s.label),
          items: e.items.map((it, j) => item({ _type: "finding", k: ls(it.k, s.items?.[j]?.k), v: lt(it.v, s.items?.[j]?.v) })),
        }));
        break;
      case "full":
        out.push(item({ _type: "imageFullSection", image: await image(e.src) }));
        break;
      case "portrait":
        out.push(item({ _type: "imagePortraitSection", image: await image(e.src) }));
        break;
      case "duo":
        out.push(item({ _type: "imagePairSection", left: await image(e.items[0].src), right: await image(e.items[1].src) }));
        break;
      case "heading":
        out.push(item({ _type: "headingSection", text: ls(e.text, s.text), ...(e.eyebrow ? { eyebrow: ls(e.eyebrow, s.eyebrow) } : {}) }));
        break;
      case "prose":
        out.push(item({ _type: "proseSection", paras: e.paras.map((p, j) => item(lt(p, s.paras?.[j]))) }));
        break;
      case "list":
        out.push(item({ _type: "listSection", ordered: Boolean(e.ordered), items: e.items.map((p, j) => item(lt(p, s.items?.[j]))) }));
        break;
      case "stats":
        out.push(item({
          _type: "statsSection",
          items: e.items.map((it, j) => item({ _type: "stat", value: ls(it.value, s.items?.[j]?.value), label: ls(it.label, s.items?.[j]?.label) })),
        }));
        break;
      case "chart":
        out.push(item({ _type: "chartSection", image: await image(e.src, [e.alt, s.alt]), caption: lt(e.caption, s.caption) }));
        break;
      case "table":
        out.push(item({
          _type: "tableSection",
          head: e.head.map((h, j) => item(ls(h, s.head?.[j]))),
          rows: e.rows.map((r, j) => item({ _type: "row", cells: r.map((c, k) => item(lt(c, s.rows?.[j]?.[k]))) })),
          ...(e.note ? { note: lt(e.note, s.note) } : {}),
        }));
        break;
      default:
        console.warn(`  ! unknown block kind "${e.kind}" skipped`);
    }
  }
  return out;
}

/* ── Documents ─────────────────────────────────────────────────────────── */
async function buildDocs() {
  const docs = [];
  const E = enMsg, S = sqMsg;

  // Services
  const cards = {
    branding: { title: "Brand", image: "/img/brand-solea.webp", desc: "brandDesc" },
    websites: { title: "Websites", image: "/img/websites-ame.webp", desc: "websitesDesc" },
    marketing: { title: "Marketing", image: "/img/marketing.png", desc: "growthDesc" },
    automation: { title: "Automation", image: "/img/automation-flow.webp", desc: "automationDesc" },
  };
  for (const [i, slug] of SERVICE_ORDER.entries()) {
    const e = offersEn[slug], s = offersSq[slug], c = cards[slug];
    docs.push({
      _id: `service-${slug}`,
      _type: "service",
      orderRank: rank(i),
      name: ls(e.name, s.name),
      slug: { _type: "slug", current: slug },
      cardTitle: ls(c.title, c.title),
      cardDescription: lt(E.welcome[c.desc], S.welcome[c.desc]),
      cardImage: await image(c.image, c.title),
      eyebrow: ls(e.eyebrow, s.eyebrow),
      headline: ls(e.headline, s.headline),
      summary: lt(e.offer, s.offer),
      heroImage: await image(e.heroImage, [e.heroAlt, s.heroAlt]),
      inShort: lt(e.shift.body, s.shift.body),
      duration: ls(e.cadence, s.cadence),
      availability: ls(e.booking, s.booking),
      tiers: e.tiers.map((t, j) => {
        const q = s.tiers[j] ?? {};
        return item({
          _type: "tier",
          name: ls(t.name, q.name),
          price: ls(t.price, q.price),
          summary: lt(t.summary, q.summary),
          ...(t.builds ? { builds: ls(t.builds, q.builds) } : {}),
          scope: ll(t.scope, q.scope),
          featured: Boolean(t.featured),
        });
      }),
      includes: e.includes.map((g, j) => item({ _type: "group", label: ls(g.label, s.includes[j]?.label), items: ll(g.items, s.includes[j]?.items) })),
      faqs: e.faqs.map((f, j) => item({ _type: "faq", q: ls(f.q, s.faqs[j]?.q), a: lt(f.a, s.faqs[j]?.a) })),
      // Keep today's browser-tab / Google titles exactly as they are.
      seo: { _type: "seo", title: ls(SEO_TITLES[slug], SEO_TITLES[slug]) },
    });
  }

  // Projects
  const tiles = {
    solea: { meta: "metaSolea", img: "/img/solea/solea-hero.webp" },
    intellimation: { meta: "meta01", img: "/img/iai 4.png" },
    ame: { meta: "meta04", img: "/img/work-3.jpg" },
    "vs-2026": { meta: "metaVs2026", img: "/img/vs-2026/hero-finale.webp" },
  };
  const order = [...LIVE_PROJECTS, ...Object.keys(casesEn).filter((k) => !LIVE_PROJECTS.includes(k))];
  for (const [i, slug] of order.entries()) {
    const e = casesEn[slug], s = casesSq[slug] ?? {};
    const tile = tiles[slug];
    const live = LIVE_PROJECTS.includes(slug);
    docs.push({
      _id: live ? `project-${slug}` : `drafts.project-${slug}`,
      _type: "project",
      orderRank: rank(i),
      title: e.name,
      slug: { _type: "slug", current: slug },
      client: e.name,
      kind: KINDS[slug] ?? "client",
      ...(FACTS[slug]?.year ? { year: FACTS[slug].year } : {}),
      ...(FACTS[slug]?.location ? { location: ls(...FACTS[slug].location) } : {}),
      industry: ls(e.snapshot.industry, s.snapshot?.industry),
      category: ls(e.category, s.category),
      shortDescription: tile ? ls(E.work[tile.meta], S.work[tile.meta]) : ls(e.category, s.category),
      featuredImage: await image(e.heroImage),
      ...(tile && tile.img !== e.heroImage ? { cardImage: await image(tile.img) } : {}),
      ...(slug === "vs-2026" ? { publishedAt: "2026-10-19" } : {}),
      featured: live,
      overviewHeading: ls(e.overviewHeading, s.overviewHeading),
      overview: lt(e.overview, s.overview),
      services: ll(e.snapshot.services, s.snapshot?.services),
      timeline: ls(e.snapshot.timeline, s.snapshot?.timeline),
      deliverables: ll(e.snapshot.deliverables, s.snapshot?.deliverables),
      sections: await sections(e.blocks, s.blocks),
      ...(e.finalImage ? { finalImage: await image(e.finalImage.src) } : {}),
    });
  }

  // Homepage
  docs.push({
    _id: "homepage",
    _type: "homepage",
    heroIntro: lt(E.hero.intro, S.hero.intro),
    heroLead: lt(E.hero.lead, S.hero.lead),
    heroPrimaryCta: linkObj(E.hero.ctaCall, S.hero.ctaCall, "/#contact"),
    heroSecondaryCta: linkObj(E.hero.ctaWork, S.hero.ctaWork, "/work"),
    introLabel: ls(E.welcome.label, S.welcome.label),
    introHeading: ls(E.welcome.heading, S.welcome.heading),
    introText: lt(E.welcome.intro, S.welcome.intro),
    introCta: linkObj(E.welcome.cta, S.welcome.cta, "/services"),
    pillars: await Promise.all([
      ["p1", "/branding"],
      ["p3", "/events"],
      ["p2", "/marketing"],
      ["p4", "/brand-growth-audit"],
    ].map(async ([k, href]) => ({
      _type: "pillar",
      _key: key(),
      title: ls(E.welcome[`${k}Title`], S.welcome[`${k}Title`]),
      description: lt(E.welcome[`${k}Desc`], S.welcome[`${k}Desc`]),
      link: linkObj(E.welcome[`${k}Title`], S.welcome[`${k}Title`], href),
    }))),
    workLabel: ls(E.work.label, S.work.label),
    workIntroA: lt(E.work.introA, S.work.introA),
    workIntroB: lt(E.work.introB, S.work.introB),
    workCta: linkObj(E.work.cta, S.work.cta, "/work"),
    featuredProjects: LIVE_PROJECTS.map((s) => ref(`project-${s}`)),
    clientsLabel: ls(E.clients.label, S.clients.label),
    clients: ["intellimation.ai", "Soléa Aesthetics", "AMË", "oxyzn", "seereen", "355"],
    bannerImage: await image("/img/banner-light-bw.webp", "Window light and shadow falling across a wall beside a travertine block and a glass jar, in black and white, from the Soléa shoot."),
    bannerText: lt(E.banner.text, S.banner.text),
    bannerCta: linkObj(E.banner.cta, S.banner.cta, "/#contact"),
    founderImage: await image("/img/founder-portrait.webp", "Jessica Feto, founder and creative director of noova, seated in a cream bouclé armchair against a panelled wall."),
    founderLabel: ls(E.founder.label, S.founder.label),
    founderHeadingA: ls(E.founder.headingA, S.founder.headingA),
    founderHeadingB: ls(E.founder.headingB, S.founder.headingB),
    founderParagraphs: ["p1", "p2", "p3"].map((k) => item(lt(E.founder[k], S.founder[k]))),
    founderCta: linkObj(E.founder.cta, S.founder.cta, "/story"),
  });

  // About
  docs.push({
    _id: "about",
    _type: "about",
    eyebrow: ls(E.studio.eyebrow, S.studio.eyebrow),
    headline: ls(E.studio.headline, S.studio.headline),
    intro: lt(E.studio.intro, S.studio.intro),
    sections: [1, 2, 3, 4].map((n) => item({ _type: "aboutSection", heading: ls(E.studio[`h${n}`], S.studio[`h${n}`]), body: lt(E.studio[`p${n}`], S.studio[`p${n}`]) })),
    storyLink: linkObj(E.studio.storyCta, S.studio.storyCta, "/story"),
    seo: { _type: "seo", title: ls(E.studio.metaTitle, S.studio.metaTitle), description: lt(E.studio.metaDesc, S.studio.metaDesc) },
  });

  // Contact
  docs.push({
    _id: "contact",
    _type: "contact",
    email: "hello@noovadata.com",
    heading: ls(E.contact.heading, S.contact.heading),
    intro: lt(E.contact.intro, S.contact.intro),
    buttonLabel: ls(E.contact.submit, S.contact.submit),
    location: ls(E.contact.location, S.contact.location),
    socials: [
      item({ _type: "social", label: "Instagram", url: "https://www.instagram.com/noovadata/" }),
      item({ _type: "social", label: "LinkedIn", url: "https://www.linkedin.com/company/noova-data/" }),
    ],
    offices: [
      item({ _type: "office", city: ls(E.footer.londonHeading, S.footer.londonHeading), address: "167–169 Great Portland Street\n5th Floor\nLondon\nW1W 5PF" }),
      item({ _type: "office", city: ls(E.footer.tiranaHeading, S.footer.tiranaHeading), address: "Aleksandër Moisiu 4\nTirana\nAlbania" }),
    ],
  });

  // Website settings
  const F = E.footer, G = S.footer;
  docs.push({
    _id: "siteSettings",
    _type: "siteSettings",
    brandName: "noova",
    logo: await image("/brand/monogram-ink.png", "noova"),
    logoLight: await image("/brand/monogram-white.png", "noova"),
    navigation: [
      item(linkObj(E.nav.portfolio, S.nav.portfolio, "/work")),
      item(linkObj(E.nav.events, S.nav.events, "/events")),
      item(linkObj(E.nav.services, S.nav.services, "/#welcome")),
      item(linkObj(E.nav.aboutStudio, S.nav.aboutStudio, "/studio")),
    ],
    headerCta: linkObj(E.nav.contact, S.nav.contact, "/#contact"),
    footerTagline: ls(F.tagline, G.tagline),
    footerDescription: lt(F.description, G.description),
    footerNavHeading: ls(F.navHeading, G.navHeading),
    footerLinks: [
      item(linkObj(F.home, G.home, "/")),
      item(linkObj(F.portfolio, G.portfolio, "/work")),
      item(linkObj(F.events, G.events, "/events")),
      item(linkObj(F.services, G.services, "/#welcome")),
      item(linkObj(F.studio, G.studio, "/studio")),
      item(linkObj(F.contact, G.contact, "/#contact")),
    ],
    footerConnectHeading: ls(F.connectHeading, G.connectHeading),
    copyright: ls(F.rights, G.rights),
    studioLabel: ls(F.studioLabel, G.studioLabel),
    footerNote: lt(F.aiNote, G.aiNote),
    seoTitle: ls(E.meta.title, S.meta.title),
    seoDescription: lt(E.meta.description, S.meta.description),
    seoShareDescription: lt(E.meta.ogDescription, S.meta.ogDescription),
  });

  return docs;
}

/* ── Run ───────────────────────────────────────────────────────────────── */
const docs = await buildDocs();
if (DRY) {
  const out = join(ROOT, ".next/cache/sanity-import-dry-run.json");
  writeFileSync(out, JSON.stringify(docs, null, 2));
  console.log(`Dry run: ${docs.length} documents, ${uploaded.size} images → ${out}`);
} else {
  const tx = client.transaction();
  for (const d of docs) tx.createOrReplace(d);
  await tx.commit({ visibility: "async" });
  console.log(`Imported ${docs.length} documents and ${uploaded.size} images into ${projectId}/${dataset}.`);
}
