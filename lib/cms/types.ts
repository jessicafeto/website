/**
 * The shapes the website's components render. Content comes from Sanity
 * (lib/cms/index.ts) or, when Sanity isn't connected, from the JSON bundled
 * with the site (lib/cms/fallback.ts) — the components never know which.
 */
import type { CaseStudy as BaseCaseStudy } from "@/content/caseStudies";
import type { Offer as BaseOffer } from "@/content/offers";

export type Img = {
  src: string;
  w: number;
  h: number;
  alt?: string;
  /** CSS object-position from the editor's hotspot, e.g. "40% 30%". */
  pos?: string;
};

export type NavLink = { label: string; href: string };

export type Seo = {
  title?: string;
  description?: string;
  image?: Img | null;
  noIndex?: boolean;
};

export type SiteSettings = {
  logo: Img;
  logoLight: Img;
  nav: NavLink[];
  headerCta: NavLink;
  footer: {
    tagline: string;
    description: string;
    navHeading: string;
    links: NavLink[];
    connectHeading: string;
    copyright: string;
    studioLabel: string;
    note: string;
  };
  email: string;
  socials: { label: string; url: string }[];
  offices: { city: string; lines: string[] }[];
  seo: { title: string; description: string; shareDescription: string; image: Img | null };
};

export type ContactContent = {
  heading: string;
  intro: string;
  buttonLabel: string;
  location: string;
  email: string;
};

export type ServiceCard = {
  no: string;
  title: string;
  description: string;
  /** What's included: plain keywords, shown on the Services page. */
  deliverables: string[];
  /** How the work is measured: one short line. */
  measure: string;
  image: Img;
  href: string;
};
export type ProjectTile = { no: string; name: string; meta: string; slug: string; image: Img };

export type HomeContent = {
  hero: {
    /** Small line above the headline, e.g. "Brand & innovation studio · London & Tirana". */
    eyebrow: string;
    /** The page's one h1. */
    intro: string;
    lead: string;
    primary: NavLink;
    secondary: NavLink;
  };
  intro: { label: string; heading: string; text: string; cta: NavLink };
  services: ServiceCard[];
  work: { label: string; introA: string; introB: string; projects: ProjectTile[]; cta: NavLink };
  clients: { label: string; names: string[] };
  /** Full-width photograph with a short statement over it, under the clients strip. */
  banner: { image: Img; text: string; cta: NavLink };
  founder: {
    image: Img;
    label: string;
    headingA: string;
    headingB: string;
    paragraphs: string[];
    cta: NavLink;
  };
  contact: ContactContent;
  seo: Seo | null;
};

export type Offer = Omit<BaseOffer, "slug"> & {
  slug: string;
  heroPos?: string;
  seo?: Seo | null;
};

export type EventItem = {
  id: string;
  title: string;
  client?: string;
  date: string;
  location?: string;
  format?: string;
  description?: string;
  role: string[];
  image?: Img;
  /** Slug of a related case study, if any. */
  projectSlug?: string;
};

/** What a project is, shown on the Work page so concepts never pass as client work. */
export type ProjectKind = "client" | "concept" | "research";

export type CaseStudy = BaseCaseStudy & {
  /** One line, e.g. "Aesthetics · Branding, Creative & Social". */
  meta?: string;
  kind?: ProjectKind;
  /** e.g. "2025" or "2025–present". */
  year?: string;
  location?: string;
  /** Tile image for the homepage and the Work page (falls back to the hero). */
  cover?: Img;
  heroPos?: string;
  heroAlt?: string;
  story?: { key: "challenge" | "strategy" | "execution" | "results"; text: string }[];
  gallery?: Img[];
  projectUrl?: string;
  seo?: Seo | null;
};

export type AboutContent = {
  eyebrow: string;
  headline: string;
  intro: string;
  sections: { h: string; p: string }[];
  valuesHeading: string;
  values: { title: string; description: string }[];
  images: Img[];
  storyLink: NavLink | null;
  seo: Seo | null;
};

export type PostSummary = {
  title: string;
  slug: string;
  excerpt: string;
  image: Img | null;
  publishedAt: string;
  author: string;
};

export type Post = PostSummary & {
  // Portable Text blocks, rendered by components/insights/ArticleBody.tsx
  body: unknown[];
  authorRole: string;
  seo: Seo | null;
};
