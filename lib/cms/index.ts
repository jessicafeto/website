import "server-only";
import { cache } from "react";
import { stegaClean } from "next-sanity";
import { sanityFetch } from "@/sanity/lib/fetch";
import { imageUrl } from "@/sanity/lib/image";
import type { Block } from "@/content/caseStudies";
import * as fb from "./fallback";
import type {
  AboutContent,
  CaseStudy,
  ContactContent,
  EventItem,
  HomeContent,
  Img,
  NavLink,
  Offer,
  Post,
  PostSummary,
  Seo,
  SiteSettings,
} from "./types";

export type * from "./types";

/* ────────────────────────────────────────────────────────────────────────────
 * Helpers: pick the visitor's language (falling back to English), and turn
 * Sanity image fields into { src, w, h, alt, pos }.
 * ──────────────────────────────────────────────────────────────────────────── */

/* eslint-disable @typescript-eslint/no-explicit-any */
type Raw = any;

const has = (v: unknown) =>
  Array.isArray(v) ? v.length > 0 : typeof v === "string" ? stegaClean(v).trim().length > 0 : v != null;

function L(v: Raw, locale: string): string {
  if (!v) return "";
  if (typeof v === "string") return v;
  return has(v[locale]) ? v[locale] : (v.en ?? "");
}

function LL(v: Raw, locale: string): string[] {
  if (!v) return [];
  return (has(v[locale]) ? v[locale] : (v.en ?? [])).filter(Boolean);
}

const clean = (v: unknown) => (typeof v === "string" ? stegaClean(v) : "");

function img(v: Raw, locale = "en"): Img | null {
  const ref = clean(v?.asset?._ref);
  // Asset IDs encode the original size: image-<hash>-<w>x<h>-<ext>
  const m = ref.match(/^image-[a-zA-Z0-9]+-(\d+)x(\d+)-[a-z0-9]+$/);
  if (!m) return null;
  let w = Number(m[1]);
  let h = Number(m[2]);
  if (v.crop) {
    w = Math.round(w * (1 - (v.crop.left ?? 0) - (v.crop.right ?? 0)));
    h = Math.round(h * (1 - (v.crop.top ?? 0) - (v.crop.bottom ?? 0)));
  }
  const hs = v.hotspot;
  return {
    src: imageUrl(v),
    w,
    h,
    alt: L(v.alt, locale),
    pos: hs ? `${Math.round(hs.x * 100)}% ${Math.round(hs.y * 100)}%` : undefined,
  };
}

function link(v: Raw, locale: string, fallback: NavLink): NavLink {
  if (!v?.href) return fallback;
  return { label: L(v.label, locale) || fallback.label, href: clean(v.href) };
}

function seo(v: Raw, locale: string): Seo | null {
  if (!v) return null;
  return {
    title: L(v.title, locale) || undefined,
    description: L(v.description, locale) || undefined,
    image: img(v.image, locale),
    noIndex: Boolean(v.noIndex),
  };
}

const pad = (i: number) => String(i + 1).padStart(2, "0");

/* ────────────────────────────────────────────────────────────────────────────
 * Queries
 * ──────────────────────────────────────────────────────────────────────────── */

const SERVICES_Q = `*[_type == "service" && defined(slug.current)] | order(orderRank asc)`;
const PROJECTS_Q = `*[_type == "project" && defined(slug.current)] | order(orderRank asc)`;

const getRawSettings = cache(() => sanityFetch<Raw>(`*[_id == "siteSettings"][0]`));
const getRawContact = cache(() => sanityFetch<Raw>(`*[_id == "contact"][0]`));
const getRawServices = cache(() => sanityFetch<Raw[]>(SERVICES_Q));
const getRawProjects = cache(() => sanityFetch<Raw[]>(PROJECTS_Q));

/* ────────────────────────────────────────────────────────────────────────────
 * Website settings & contact
 * ──────────────────────────────────────────────────────────────────────────── */

function withChecker(nav: NavLink[], fallbackNav: NavLink[]): NavLink[] {
  if (nav.some((l) => l.href === "/website-checker")) return nav;
  const checker = fallbackNav.find((l) => l.href === "/website-checker");
  return checker ? [...nav, checker] : nav;
}

export async function getSiteSettings(locale: string): Promise<SiteSettings> {
  const [s, c] = await Promise.all([getRawSettings(), getRawContact()]);
  const f = fb.fallbackSettings(locale);
  if (!s && !c) return f;
  const links = (arr: Raw[] | undefined, fall: NavLink[]) =>
    arr?.length ? arr.map((l) => link(l, locale, { label: "", href: "/" })) : fall;
  return {
    logo: img(s?.logo, locale) ?? f.logo,
    logoLight: img(s?.logoLight, locale) ?? f.logoLight,
    // The Website checker link is added in code (not Sanity) so it ships with
    // the page itself; the existing menu links are kept exactly as they are.
    nav: withChecker(links(s?.navigation, f.nav), f.nav),
    headerCta: link(s?.headerCta, locale, f.headerCta),
    footer: {
      tagline: L(s?.footerTagline, locale) || f.footer.tagline,
      description: L(s?.footerDescription, locale) || f.footer.description,
      navHeading: L(s?.footerNavHeading, locale) || f.footer.navHeading,
      links: links(s?.footerLinks, f.footer.links),
      connectHeading: L(s?.footerConnectHeading, locale) || f.footer.connectHeading,
      copyright: L(s?.copyright, locale) || f.footer.copyright,
      studioLabel: L(s?.studioLabel, locale) || f.footer.studioLabel,
      note: s ? L(s.footerNote, locale) : f.footer.note,
    },
    email: c?.email || f.email,
    socials: c?.socials?.length
      ? c.socials.map((x: Raw) => ({ label: x.label, url: clean(x.url) }))
      : c
        ? []
        : f.socials,
    offices: c?.offices?.length
      ? c.offices.map((o: Raw) => ({ city: L(o.city, locale), lines: String(o.address ?? "").split("\n").filter(Boolean) }))
      : c
        ? []
        : f.offices,
    seo: {
      title: L(s?.seoTitle, locale) || f.seo.title,
      description: L(s?.seoDescription, locale) || f.seo.description,
      shareDescription: L(s?.seoShareDescription, locale) || f.seo.shareDescription,
      image: img(s?.seoImage, locale),
    },
  };
}

export async function getContact(locale: string): Promise<ContactContent> {
  const c = await getRawContact();
  const f = fb.fallbackContact(locale);
  if (!c) return f;
  return {
    heading: L(c.heading, locale) || f.heading,
    intro: L(c.intro, locale),
    buttonLabel: L(c.buttonLabel, locale) || f.buttonLabel,
    location: L(c.location, locale),
    email: c.email || f.email,
  };
}

/* ────────────────────────────────────────────────────────────────────────────
 * Services
 * ──────────────────────────────────────────────────────────────────────────── */

function mapService(s: Raw, locale: string): Offer {
  const hero = img(s.heroImage, locale);
  return {
    slug: clean(s.slug?.current),
    eyebrow: L(s.eyebrow, locale),
    name: L(s.name, locale),
    heroImage: hero?.src ?? "",
    heroAlt: hero?.alt ?? "",
    heroPos: hero?.pos,
    headline: L(s.headline, locale),
    offer: L(s.summary, locale),
    cadence: L(s.duration, locale),
    booking: L(s.availability, locale),
    shift: { heading: "", body: L(s.inShort, locale) },
    tiers: (s.tiers ?? []).map((t: Raw) => ({
      name: L(t.name, locale),
      price: L(t.price, locale),
      summary: L(t.summary, locale),
      builds: L(t.builds, locale) || undefined,
      scope: LL(t.scope, locale),
      featured: Boolean(t.featured),
    })),
    includes: (s.includes ?? []).map((g: Raw) => ({ label: L(g.label, locale), items: LL(g.items, locale) })),
    process: [],
    faqs: (s.faqs ?? []).map((q: Raw) => ({ q: L(q.q, locale), a: L(q.a, locale) })),
    seo: seo(s.seo, locale),
  };
}

export async function getServices(locale: string): Promise<Offer[]> {
  const raw = await getRawServices();
  if (!raw?.length) return fb.fallbackServices(locale);
  return raw.map((s) => mapService(s, locale));
}

export async function getService(locale: string, slug: string) {
  const all = await getServices(locale);
  const offer = all.find((o) => o.slug === slug);
  if (!offer) return null;
  return { offer, others: all.filter((o) => o.slug !== slug) };
}

/** Services noova no longer offers. Their pages redirect to /services (see
 * next.config.ts) and are left out of the sitemap; the Sanity documents stay. */
export const RETIRED_SERVICES = ["websites", "automation"];

export async function getServiceSlugs(): Promise<string[]> {
  const raw = await getRawServices();
  return raw?.length ? raw.map((s) => clean(s.slug.current)) : fb.fallbackServices("en").map((o) => o.slug);
}

/* ────────────────────────────────────────────────────────────────────────────
 * Projects (case studies)
 * ──────────────────────────────────────────────────────────────────────────── */

function mapSection(b: Raw, locale: string): Block | null {
  const T = (v: Raw) => L(v, locale);
  switch (b._type) {
    case "captionSection":
      return { kind: "caption", label: T(b.label), note: T(b.note) };
    case "findingsSection":
      return { kind: "findings", label: T(b.label), items: (b.items ?? []).map((i: Raw) => ({ k: T(i.k), v: T(i.v) })) };
    case "imageFullSection":
    case "imagePortraitSection": {
      const i = img(b.image, locale);
      return i ? { kind: b._type === "imageFullSection" ? "full" : "portrait", src: i.src, w: i.w, h: i.h } : null;
    }
    case "imagePairSection": {
      const a = img(b.left, locale);
      const c = img(b.right, locale);
      return a && c ? { kind: "duo", items: [a, c] } : null;
    }
    case "headingSection":
      return { kind: "heading", text: T(b.text), eyebrow: T(b.eyebrow) || undefined };
    case "proseSection":
      return { kind: "prose", paras: (b.paras ?? []).map(T).filter(Boolean) };
    case "listSection":
      return { kind: "list", items: (b.items ?? []).map(T).filter(Boolean), ordered: Boolean(b.ordered) };
    case "statsSection":
      return { kind: "stats", items: (b.items ?? []).map((i: Raw) => ({ value: T(i.value), label: T(i.label) })) };
    case "chartSection": {
      const i = img(b.image, locale);
      return i ? { kind: "chart", src: i.src, w: i.w, h: i.h, alt: i.alt ?? "", caption: T(b.caption) } : null;
    }
    case "tableSection":
      return {
        kind: "table",
        head: (b.head ?? []).map(T),
        rows: (b.rows ?? []).map((r: Raw) => (r.cells ?? []).map(T)),
        note: T(b.note) || undefined,
      };
    default:
      return null;
  }
}

function mapProject(p: Raw, locale: string): CaseStudy {
  const hero = img(p.featuredImage, locale);
  const story = (["challenge", "strategy", "execution", "results"] as const)
    .map((key) => ({ key, text: L(p[key], locale) }))
    .filter((s) => s.text);
  return {
    slug: clean(p.slug?.current),
    name: p.title ?? "",
    category: L(p.category, locale),
    meta: L(p.shortDescription, locale) || L(p.category, locale),
    // Older documents may not have a type yet: use the known value for the slug.
    kind:
      (["client", "concept", "research"] as const).find((k) => k === clean(p.kind)) ??
      fb.FALLBACK_PROJECT_KINDS[clean(p.slug?.current)] ??
      "client",
    cover: img(p.cardImage, locale) ?? hero ?? undefined,
    year: clean(p.year) || undefined,
    location: L(p.location, locale) || undefined,
    heroImage: hero?.src ?? "",
    heroAlt: hero?.alt || undefined,
    heroPos: hero?.pos,
    overviewHeading: L(p.overviewHeading, locale),
    overview: L(p.overview, locale),
    snapshot: {
      industry: L(p.industry, locale),
      services: LL(p.services, locale),
      timeline: L(p.timeline, locale),
      deliverables: LL(p.deliverables, locale),
    },
    blocks: (p.sections ?? []).map((b: Raw) => mapSection(b, locale)).filter(Boolean) as Block[],
    finalImage: img(p.finalImage, locale) ?? undefined,
    story,
    gallery: (p.gallery ?? []).map((x: Raw) => img(x, locale)).filter(Boolean) as Img[],
    projectUrl: clean(p.projectUrl) || undefined,
    seo: seo(p.seo, locale),
  };
}

export async function getProjects(locale: string): Promise<CaseStudy[]> {
  const raw = await getRawProjects();
  if (!raw?.length) return fb.fallbackProjects(locale);
  return raw.map((p) => mapProject(p, locale));
}

export async function getProject(locale: string, slug: string) {
  const raw = await getRawProjects();
  if (!raw?.length) return fb.fallbackProject(locale, slug);
  const i = raw.findIndex((p) => clean(p.slug?.current) === slug);
  if (i < 0) return null;
  return {
    cs: mapProject(raw[i], locale),
    next: mapProject(raw[(i + 1) % raw.length], locale),
  };
}

export async function getProjectSlugs(): Promise<string[]> {
  const raw = await getRawProjects();
  return raw?.length ? raw.map((p) => clean(p.slug.current)) : fb.fallbackProjects("en").map((c) => c.slug);
}

/* ────────────────────────────────────────────────────────────────────────────
 * Events
 * ──────────────────────────────────────────────────────────────────────────── */

export async function getEvents(locale: string): Promise<EventItem[]> {
  const raw = await sanityFetch<Raw[]>(
    `*[_type == "event"] | order(sortDate desc){ ..., "projectSlug": project->slug.current }`,
  );
  if (!raw?.length) return fb.fallbackEvents();
  return raw.map((e) => ({
    id: clean(e._id),
    title: e.title ?? "",
    client: clean(e.client) ? e.client : undefined,
    date: L(e.dateLabel, locale),
    location: L(e.location, locale) || undefined,
    format: L(e.format, locale) || undefined,
    description: L(e.description, locale) || undefined,
    role: LL(e.role, locale),
    image: img(e.image, locale) ?? undefined,
    projectSlug: clean(e.projectSlug) || undefined,
  }));
}

/* ────────────────────────────────────────────────────────────────────────────
 * Homepage
 * ──────────────────────────────────────────────────────────────────────────── */

export async function getHomepage(locale: string): Promise<HomeContent> {
  const [h, projects, contact] = await Promise.all([
    sanityFetch<Raw>(`*[_id == "homepage"][0]{ ..., "featuredProjectIds": featuredProjects[]._ref }`),
    getRawProjects(),
    getContact(locale),
  ]);
  const f = fb.fallbackHome(locale);
  if (!h) return { ...f, contact };

  // Featured lists: the homepage's own picks (in that order), else the defaults.
  const ids = (v: unknown) => (Array.isArray(v) ? v.map(clean) : []);
  const byId = (list: Raw[] | null, wanted: string[]) =>
    wanted.map((id) => list?.find((d) => clean(d._id).replace(/^drafts\./, "") === id)).filter(Boolean);

  const pickedProjects = ids(h.featuredProjectIds).length
    ? byId(projects, ids(h.featuredProjectIds))
    : (projects ?? []).filter((p) => p.featured);

  return {
    hero: {
      eyebrow: L(h.heroNote, locale),
      intro: L(h.heroIntro, locale) || f.hero.intro,
      lead: L(h.heroLead, locale),
      primary: link(h.heroPrimaryCta, locale, f.hero.primary),
      secondary: link(h.heroSecondaryCta, locale, f.hero.secondary),
    },
    intro: {
      label: L(h.introLabel, locale),
      heading: L(h.introHeading, locale) || f.intro.heading,
      text: L(h.introText, locale),
      cta: link(h.introCta, locale, f.intro.cta),
    },
    // The pillars under the banner: Sanity → Homepage → Pillars, else the defaults.
    services: h.pillars?.length
      ? h.pillars.map((p: Raw, i: number) => ({
          no: pad(i),
          title: L(p.title, locale),
          description: L(p.description, locale),
          deliverables: LL(p.deliverables, locale),
          measure: L(p.measure, locale),
          image: img(p.image, locale) ?? { src: "", w: 800, h: 1000 },
          href: clean(p.link?.href) || "/",
        }))
      : f.services,
    work: {
      label: L(h.workLabel, locale) || f.work.label,
      introA: L(h.workIntroA, locale),
      introB: L(h.workIntroB, locale),
      cta: link(h.workCta, locale, f.work.cta),
      projects: pickedProjects.map((p: Raw, i: number) => ({
        no: pad(i),
        name: p.title,
        meta: L(p.shortDescription, locale),
        slug: clean(p.slug?.current),
        image: img(p.cardImage, locale) ?? img(p.featuredImage, locale) ?? { src: "", w: 1600, h: 1200 },
      })),
    },
    clients: { label: L(h.clientsLabel, locale) || f.clients.label, names: h.clients ?? [] },
    banner: {
      image: img(h.bannerImage, locale) ?? f.banner.image,
      text: L(h.bannerText, locale) || f.banner.text,
      cta: link(h.bannerCta, locale, f.banner.cta),
    },
    founder: {
      image: img(h.founderImage, locale) ?? f.founder.image,
      label: L(h.founderLabel, locale),
      headingA: L(h.founderHeadingA, locale),
      headingB: L(h.founderHeadingB, locale),
      paragraphs: (h.founderParagraphs ?? []).map((p: Raw) => L(p, locale)).filter(Boolean),
      cta: link(h.founderCta, locale, f.founder.cta),
    },
    contact,
    seo: seo(h.seo, locale),
  };
}

/* ────────────────────────────────────────────────────────────────────────────
 * About (Studio page)
 * ──────────────────────────────────────────────────────────────────────────── */

export async function getAbout(locale: string): Promise<AboutContent> {
  const a = await sanityFetch<Raw>(`*[_id == "about"][0]`);
  const f = fb.fallbackAbout(locale);
  if (!a) return f;
  return {
    eyebrow: L(a.eyebrow, locale),
    headline: L(a.headline, locale) || f.headline,
    intro: L(a.intro, locale),
    sections: (a.sections ?? []).map((s: Raw) => ({ h: L(s.heading, locale), p: L(s.body, locale) })),
    valuesHeading: L(a.valuesHeading, locale),
    values: (a.values ?? []).map((v: Raw) => ({ title: L(v.title, locale), description: L(v.description, locale) })),
    images: (a.images ?? []).map((x: Raw) => img(x, locale)).filter(Boolean) as Img[],
    storyLink: a.storyLink?.href ? link(a.storyLink, locale, { label: "", href: "/story" }) : null,
    seo: seo(a.seo, locale) ?? f.seo,
  };
}

/* ────────────────────────────────────────────────────────────────────────────
 * Insights (blog) — Sanity only; empty when not connected.
 * ──────────────────────────────────────────────────────────────────────────── */

const POST_FIELDS = `title, "slug": slug.current, excerpt, featuredImage, publishedAt, "author": author->name, "authorRole": author->role`;

function mapPostSummary(p: Raw, locale: string): PostSummary {
  return {
    title: p.title ?? "",
    slug: clean(p.slug),
    excerpt: p.excerpt ?? "",
    image: img(p.featuredImage, locale),
    publishedAt: clean(p.publishedAt),
    author: p.author ?? "",
  };
}

export async function getPosts(locale: string): Promise<PostSummary[]> {
  const raw = await sanityFetch<Raw[]>(
    `*[_type == "post" && language == $locale && defined(slug.current) && publishedAt <= now()] | order(publishedAt desc){ ${POST_FIELDS} }`,
    { locale },
  );
  return (raw ?? []).map((p) => mapPostSummary(p, locale));
}

export async function getPost(locale: string, slug: string): Promise<Post | null> {
  const p = await sanityFetch<Raw>(
    `*[_type == "post" && language == $locale && slug.current == $slug][0]{ ${POST_FIELDS}, body, seo }`,
    { locale, slug },
  );
  if (!p) return null;
  return { ...mapPostSummary(p, locale), body: p.body ?? [], authorRole: p.authorRole ?? "", seo: seo(p.seo, locale) };
}

export async function getPostParams(): Promise<{ locale: string; slug: string }[]> {
  const raw = await sanityFetch<Raw[]>(`*[_type == "post" && defined(slug.current)]{ "locale": language, "slug": slug.current }`);
  return (raw ?? []).map((p) => ({ locale: clean(p.locale) || "en", slug: clean(p.slug) }));
}
