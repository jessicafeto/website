/**
 * The content bundled with the site (the JSON in /content and /messages),
 * shaped exactly like the Sanity content. Used when Sanity isn't connected or
 * can't be reached, and as the source for the one-off import into Sanity
 * (scripts/sanity-import.mjs reads the same JSON files).
 */
import en from "@/messages/en.json";
import sq from "@/messages/sq.json";
import { getCaseStudies } from "@/content/caseStudies";
import { getOffer, OFFER_ORDER } from "@/content/offers";
import type {
  AboutContent,
  CaseStudy,
  ContactContent,
  EventItem,
  HomeContent,
  Offer,
  ProjectKind,
  SiteSettings,
} from "./types";

type Messages = typeof en;
const msgs = (locale: string): Messages => (locale === "sq" ? (sq as unknown as Messages) : en);

/** Local image with a known size (sizes only matter for natural-aspect images). */
const local = (src: string, alt = "", w = 1600, h = 1200) => ({ src, w, h, alt });

/** The four pillars under the homepage banner. Mirrors Sanity → Homepage → Pillars. */
export const FALLBACK_PILLARS = [
  { key: "p1", href: "/branding" },
  { key: "p2", href: "/services#websites" },
  { key: "p3", href: "/services#social-media-content" },
  { key: "p4", href: "/services#marketing-strategy" },
  { key: "p5", href: "/services#data-analytics" },
  { key: "p6", href: "/events" },
] as const;

/** Homepage project tiles — previously hard-coded in components/home/SelectedWork.tsx. */
export const FALLBACK_PROJECT_TILES = [
  { meta: "metaSolea", slug: "solea", img: "/img/solea/solea-hero.webp" },
  { meta: "meta01", slug: "intellimation", img: "/img/iai 4.png" },
  { meta: "meta04", slug: "ame", img: "/img/work-3.jpg" },
  { meta: "metaVs2026", slug: "vs-2026", img: "/img/vs-2026/hero-finale.webp" },
] as const;

export const FALLBACK_CLIENTS = ["intellimation.ai", "Soléa Aesthetics", "AMË", "oxyzn", "seereen", "355"];

export const FALLBACK_SOCIALS = [
  { label: "Instagram", url: "https://www.instagram.com/noovadata/" },
  { label: "LinkedIn", url: "https://www.linkedin.com/company/noova-data/" },
];

export const FALLBACK_EMAIL = "hello@noovadata.com";

export function fallbackSettings(locale: string): SiteSettings {
  const m = msgs(locale);
  return {
    logo: local("/brand/monogram-ink.png", "noova", 148, 134),
    logoLight: local("/brand/monogram-white.png", "noova", 148, 134),
    nav: [
      { label: m.nav.portfolio, href: "/work" },
      { label: m.nav.events, href: "/events" },
      { label: m.nav.services, href: "/#welcome" },
      { label: m.nav.aboutStudio, href: "/studio" },
      { label: m.nav.team, href: "/team" },
      { label: m.nav.checker, href: "/website-checker" },
    ],
    headerCta: { label: m.nav.contact, href: "/#contact" },
    footer: {
      tagline: m.footer.tagline,
      description: m.footer.description,
      navHeading: m.footer.navHeading,
      links: [
        { label: m.footer.home, href: "/" },
        { label: m.footer.portfolio, href: "/work" },
        { label: m.footer.events, href: "/events" },
        { label: m.footer.services, href: "/#welcome" },
        { label: m.footer.studio, href: "/studio" },
        { label: m.footer.team, href: "/team" },
        { label: m.footer.contact, href: "/#contact" },
      ],
      connectHeading: m.footer.connectHeading,
      copyright: m.footer.rights,
      studioLabel: m.footer.studioLabel,
      note: "",
    },
    email: FALLBACK_EMAIL,
    socials: FALLBACK_SOCIALS,
    offices: [
      { city: m.footer.londonHeading, lines: ["167–169 Great Portland Street", "5th Floor", "London", "W1W 5PF"] },
      { city: m.footer.tiranaHeading, lines: ["Aleksandër Moisiu 4", "Tirana", "Albania"] },
    ],
    seo: { title: m.meta.title, description: m.meta.description, shareDescription: m.meta.ogDescription, image: null },
  };
}

export function fallbackContact(locale: string): ContactContent {
  const m = msgs(locale);
  return {
    heading: m.contact.heading,
    intro: m.contact.intro,
    buttonLabel: m.contact.submit,
    location: m.contact.location,
    email: FALLBACK_EMAIL,
  };
}

export function fallbackHome(locale: string): HomeContent {
  const m = msgs(locale);
  const cases = Object.fromEntries(getCaseStudies(locale).map((c) => [c.slug, c]));
  return {
    hero: {
      eyebrow: "",
      intro: m.hero.intro,
      lead: m.hero.lead,
      primary: { label: m.hero.ctaCall, href: "/#contact" },
      secondary: { label: m.hero.ctaWork, href: "/work" },
    },
    intro: { label: m.welcome.label, heading: m.welcome.heading, text: m.welcome.intro, cta: { label: m.welcome.cta, href: "/services" } },
    services: FALLBACK_PILLARS.map((p, i) => ({
      no: String(i + 1).padStart(2, "0"),
      title: m.welcome[`${p.key}Title`],
      description: m.welcome[`${p.key}Desc`],
      deliverables: (m.welcome[`${p.key}Items`] as unknown as string[]) ?? [],
      measure: m.welcome[`${p.key}Measure`] ?? "",
      // No photo yet: the card shows a placeholder until one is added in Sanity.
      image: { src: "", w: 800, h: 1000 },
      href: p.href,
    })),
    work: {
      label: m.work.label,
      introA: m.work.introA,
      introB: m.work.introB,
      cta: { label: m.work.cta, href: "/work" },
      projects: FALLBACK_PROJECT_TILES.map((p, i) => ({
        no: String(i + 1).padStart(2, "0"),
        name: cases[p.slug]?.name ?? p.slug,
        meta: m.work[p.meta],
        slug: p.slug,
        image: local(p.img),
      })),
    },
    clients: { label: m.clients.label, names: FALLBACK_CLIENTS },
    banner: {
      image: { ...local("/img/banner-cherry.webp", "A single oxblood-red cherry on top of a white frosted cake on a stone stand, in black and white.", 2400, 1014), pos: "72% 40%" },
      text: m.banner.text,
      cta: { label: m.banner.cta, href: "/#contact" },
    },
    founder: {
      image: { ...local("/img/team-jessica.webp", "Jessica Feto, founder and creative director of noova, seated in a black suit against a warm grey backdrop.", 1206, 1506), pos: "50% 30%" },
      label: m.founder.label,
      headingA: m.founder.headingA,
      headingB: m.founder.headingB,
      paragraphs: [m.founder.p1, m.founder.p2, m.founder.p3],
      cta: { label: m.founder.cta, href: "/story" },
    },
    contact: fallbackContact(locale),
    seo: null,
  };
}

export function fallbackServices(locale: string): Offer[] {
  return OFFER_ORDER.map((s) => getOffer(locale, s));
}

/**
 * Events — the four executive events delivered for intellimation.ai in 2025,
 * as documented in Jessica's portfolio case study. Mirrors Sanity → Events.
 */
export const FALLBACK_EVENTS: (EventItem & { sortDate: string })[] = [
  {
    id: "event-british-consulate-reception",
    title: "British Consulate Executive Reception",
    client: "intellimation.ai",
    date: "December 2025",
    sortDate: "2025-12-01",
    location: "British Residence, New York",
    format: "Executive dinner, co-hosted with the British Consulate-General",
    description:
      "A dinner and discussion for senior financial services leaders on turning AI pilots into reliable production value. A government co-host meant a more formal register, and a higher bar for every piece of collateral.",
    role: ["Invitations", "RSVP tracking", "On-site coordination", "Event collateral"],
    projectSlug: "intellimation",
  },
  {
    id: "event-cornell-club-dinner",
    title: "Cornell Club Executive Dinner",
    client: "intellimation.ai",
    date: "Summer 2025",
    sortDate: "2025-07-01",
    location: "New York",
    format: "Invitation-only dinner",
    description:
      "Around 40 senior leaders attended. The conversations from the evening fed straight into a structured follow-up programme.",
    role: ["Guest list", "Executive invitations", "Attendee management", "Post-event follow-up"],
    projectSlug: "intellimation",
  },
  {
    id: "event-cmo-summit",
    title: "Collateral Management Optimisation Summit",
    client: "intellimation.ai",
    date: "April 2025",
    sortDate: "2025-04-01",
    location: "Hilton London",
    format: "Flagship hosted summit",
    description:
      "intellimation.ai's own summit, run from a single plan covering venue, registration, booth, branding and speakers. 248 invitations led to 80 attendees: an 80% show rate against registrations.",
    role: ["Event operations", "Invitation campaign", "Attendee management", "Branded collateral", "CRM follow-up"],
    projectSlug: "intellimation",
  },
  {
    id: "event-srp-europe",
    title: "SRP Europe",
    client: "intellimation.ai",
    date: "March 2025",
    sortDate: "2025-03-01",
    location: "London",
    format: "Industry conference, 350+ delegates",
    description:
      "Brand presence at a third-party industry conference, built for visibility and relationships with senior buyers.",
    role: ["Exhibition materials", "Branded collateral", "Executive outreach"],
    projectSlug: "intellimation",
  },
];

export function fallbackEvents(): EventItem[] {
  return FALLBACK_EVENTS.map(({ sortDate: _s, ...e }) => e);
}

/** What each bundled project is. Mirrors Sanity → Portfolio → Type of project. */
export const FALLBACK_PROJECT_KINDS: Record<string, ProjectKind> = {
  solea: "client",
  intellimation: "client",
  seereen: "client",
  "opa-taverne": "client",
  ame: "concept",
  "355": "concept",
  "her-club": "concept",
  "vs-2026": "research",
};

/**
 * Year and location, only where they are known. Mirrors Sanity → Portfolio.
 * Never fill these in with guesses: an empty value simply hides the row.
 */
export const FALLBACK_PROJECT_FACTS: Record<string, { year?: string; location?: [string, string] }> = {
  solea: { location: ["London, United Kingdom", "Londër, Mbretëri e Bashkuar"] },
  intellimation: { year: "2025–present", location: ["London · New York", "Londër · Nju Jork"] },
  "vs-2026": { year: "2026" },
};

export function fallbackProjects(locale: string): CaseStudy[] {
  const m = msgs(locale);
  return getCaseStudies(locale).map((cs) => {
    const tile = FALLBACK_PROJECT_TILES.find((t) => t.slug === cs.slug);
    return {
      ...cs,
      meta: tile ? m.work[tile.meta] : cs.category,
      cover: local(tile?.img ?? cs.heroImage),
      kind: FALLBACK_PROJECT_KINDS[cs.slug] ?? "client",
      year: FALLBACK_PROJECT_FACTS[cs.slug]?.year,
      location: FALLBACK_PROJECT_FACTS[cs.slug]?.location?.[locale === "sq" ? 1 : 0],
    };
  });
}

export function fallbackProject(locale: string, slug: string) {
  const all = fallbackProjects(locale);
  const i = all.findIndex((c) => c.slug === slug);
  return i < 0 ? null : { cs: all[i], next: all[(i + 1) % all.length] };
}

export function fallbackAbout(locale: string): AboutContent {
  const s = msgs(locale).studio;
  return {
    eyebrow: s.eyebrow,
    headline: s.headline,
    intro: s.intro,
    sections: [
      { h: s.h1, p: s.p1 },
      { h: s.h2, p: s.p2 },
      { h: s.h3, p: s.p3 },
      { h: s.h4, p: s.p4 },
    ],
    valuesHeading: "",
    values: [],
    images: [],
    storyLink: null, // founder's story archived 10 Dec 2026 (app/[locale]/_archived-story)
    seo: { title: s.metaTitle, description: s.metaDesc },
  };
}
