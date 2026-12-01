/**
 * Case studies — one immersive, image-led project page per portfolio piece
 * (/work/[slug]). Editorial "design-book" layout: full-screen hero, concise
 * overview, a minimal snapshot, then a rhythm of mixed image blocks.
 *
 * Live content is managed in Sanity (Portfolio) — see docs/sanity-cms.md.
 * The JSON in content/caseStudies.en.json / .sq.json is the bundled fallback
 * (used when Sanity isn't connected) and the source of the one-off import.
 * This file only carries the types and the lookup helpers. Image blocks carry
 * their real pixel width/height so every image renders at natural aspect and is
 * never cropped. To add frames to a project, drop files in /public/img and add
 * blocks in the JSON — nothing here needs to change.
 *
 * intellimation.ai is a REAL engagement (factual copy). The others are concept /
 * spec brand pieces.
 */
import casesEnData from "./caseStudies.en.json";
import casesSqData from "./caseStudies.sq.json";

export type Img = { src: string; w: number; h: number };

export type Block =
  | { kind: "full"; src: string; w: number; h: number }
  | { kind: "portrait"; src: string; w: number; h: number }
  | { kind: "duo"; items: [Img, Img] }
  | { kind: "caption"; label: string; note: string }
  /** A short labelled list — key findings, sources or limitations. */
  | { kind: "findings"; label: string; items: { k: string; v: string }[] }
  /*
   * Report blocks — long-form analysis pages (e.g. the VS 2026 study).
   * Text fields accept **bold** and [label](https://url) inline markup.
   */
  | { kind: "heading"; text: string; eyebrow?: string }
  | { kind: "prose"; paras: string[] }
  | { kind: "list"; items: string[]; ordered?: boolean }
  | { kind: "stats"; items: { value: string; label: string }[] }
  | { kind: "chart"; src: string; w: number; h: number; alt: string; caption: string }
  | { kind: "table"; head: string[]; rows: string[][]; note?: string };

export type Snapshot = {
  industry: string;
  services: string[];
  /** Leave empty ("") to hide the Timeline column. */
  timeline: string;
  deliverables: string[];
};

export type CaseStudy = {
  slug: string;
  name: string;
  category: string;
  heroImage: string;
  overviewHeading: string;
  overview: string;
  snapshot: Snapshot;
  blocks: Block[];
  finalImage?: Img;
};

/**
 * The projects shown on the site, in order. Only these slugs get a page;
 * others stay in the JSON (seereen, opa-taverne, 355, her-club are paused)
 * and can be brought back by adding their slug here and to SelectedWork.
 */
export const CASE_ORDER: string[] = ["solea", "intellimation", "ame", "vs-2026"];

const CASES_EN = casesEnData as unknown as Record<string, CaseStudy>;
const CASES_SQ = casesSqData as unknown as Record<string, CaseStudy>;

const BY_LOCALE: Record<string, Record<string, CaseStudy>> = {
  en: CASES_EN,
  sq: CASES_SQ,
};

export function getCaseStudy(locale: string, slug: string): CaseStudy | undefined {
  return (BY_LOCALE[locale] ?? CASES_EN)[slug];
}

export function getCaseStudies(locale: string): CaseStudy[] {
  const set = BY_LOCALE[locale] ?? CASES_EN;
  return CASE_ORDER.map((s) => set[s]);
}

/** The next project in CASE_ORDER, wrapping around to the first. */
export function getNextCaseStudy(locale: string, slug: string): CaseStudy {
  const set = BY_LOCALE[locale] ?? CASES_EN;
  const i = CASE_ORDER.indexOf(slug);
  const next = CASE_ORDER[(i + 1) % CASE_ORDER.length];
  return set[next];
}
