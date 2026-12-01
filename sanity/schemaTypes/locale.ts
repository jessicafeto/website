import { defineArrayMember, defineField, defineType, type Rule } from "sanity";

/**
 * The site is bilingual (English + Albanian). Every piece of visible copy is
 * stored as a small object with one input per language, so both translations
 * sit side by side in the editor. English is required; a missing Albanian
 * translation is only a warning — the site falls back to English for it.
 */
export const LANGUAGES = [
  { id: "en", title: "English" },
  { id: "sq", title: "Albanian (Shqip)" },
] as const;

const filled = (v: unknown) =>
  Array.isArray(v) ? v.length > 0 : typeof v === "string" ? v.trim().length > 0 : Boolean(v);

/** Use on any locale field: English required, Albanian recommended. */
export const requireEnglish = (rule: Rule) => [
  rule.custom((v?: Record<string, unknown>) =>
    filled(v?.en) ? true : "Add the English text — it is required.",
  ),
  rule
    .custom((v?: Record<string, unknown>) =>
      !filled(v?.en) || filled(v?.sq)
        ? true
        : "No Albanian translation yet — the Albanian site will show the English text.",
    )
    .warning(),
];

/** Short text — headings, labels, button text. */
export const localeString = defineType({
  name: "localeString",
  title: "Text",
  type: "object",
  fields: LANGUAGES.map((l) => defineField({ name: l.id, title: l.title, type: "string" })),
});

/** Longer text — paragraphs and descriptions. */
export const localeText = defineType({
  name: "localeText",
  title: "Paragraph",
  type: "object",
  fields: LANGUAGES.map((l) =>
    defineField({ name: l.id, title: l.title, type: "text", rows: 4 }),
  ),
});

/** A list of short items, kept separately per language (lists may differ in length). */
export const localeStringList = defineType({
  name: "localeStringList",
  title: "List",
  type: "object",
  fields: LANGUAGES.map((l) =>
    defineField({
      name: l.id,
      title: l.title,
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
  ),
});
