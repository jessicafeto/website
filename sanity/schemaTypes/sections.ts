import { defineArrayMember, defineField, defineType } from "sanity";
import {
  BlockElementIcon,
  ChartUpwardIcon,
  DocumentTextIcon,
  ImageIcon,
  ImagesIcon,
  InlineElementIcon,
  ThListIcon,
  TextIcon,
  ProjectsIcon,
  BulbOutlineIcon,
  HashIcon,
} from "@sanity/icons";
import { imageField } from "./shared";
import { requireEnglish } from "./locale";

/**
 * Project page sections — the building blocks of a case study page, rendered
 * in order below the project snapshot. Each one maps to an existing layout on
 * the site (so the design never changes, only what's inside it).
 */

const MARKUP_HINT = "Tip: wrap words in **double asterisks** for bold, and write [link text](https://…) for a link.";

const firstText = (v?: { en?: string }) => v?.en || "";

export const captionSection = defineType({
  name: "captionSection",
  title: "Text — heading & short note",
  type: "object",
  icon: TextIcon,
  fields: [
    defineField({ name: "label", title: "Heading", type: "localeString", validation: requireEnglish }),
    defineField({ name: "note", title: "Note", type: "localeText" }),
  ],
  preview: {
    select: { label: "label", note: "note" },
    prepare: ({ label, note }) => ({ title: firstText(label), subtitle: `Heading & note · ${firstText(note)}` }),
  },
});

export const imageFullSection = defineType({
  name: "imageFullSection",
  title: "Image — full width",
  type: "object",
  icon: ImageIcon,
  fields: [imageField("image", "Image", { required: true })],
  preview: {
    select: { media: "image", alt: "image.alt.en" },
    prepare: ({ media, alt }) => ({ title: alt || "Full-width image", subtitle: "Image — full width", media }),
  },
});

export const imagePortraitSection = defineType({
  name: "imagePortraitSection",
  title: "Image — centred portrait",
  type: "object",
  icon: ImageIcon,
  fields: [imageField("image", "Image", { required: true })],
  preview: {
    select: { media: "image", alt: "image.alt.en" },
    prepare: ({ media, alt }) => ({ title: alt || "Portrait image", subtitle: "Image — centred portrait", media }),
  },
});

export const imagePairSection = defineType({
  name: "imagePairSection",
  title: "Images — side-by-side pair",
  type: "object",
  icon: ImagesIcon,
  fields: [
    imageField("left", "Left image", { required: true }),
    imageField("right", "Right image", { required: true }),
  ],
  preview: {
    select: { media: "left" },
    prepare: ({ media }) => ({ title: "Image pair", subtitle: "Images — side by side", media }),
  },
});

export const findingsSection = defineType({
  name: "findingsSection",
  title: "Labelled list — findings, sources",
  type: "object",
  icon: ThListIcon,
  fields: [
    defineField({ name: "label", title: "Label", type: "localeString", validation: requireEnglish }),
    defineField({
      name: "items",
      title: "Rows",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "finding",
          fields: [
            defineField({ name: "k", title: "Label", type: "localeString", validation: requireEnglish }),
            defineField({ name: "v", title: "Text", type: "localeText", validation: requireEnglish }),
          ],
          preview: { select: { title: "k.en", subtitle: "v.en" } },
        }),
      ],
    }),
  ],
  preview: {
    select: { label: "label" },
    prepare: ({ label }) => ({ title: firstText(label), subtitle: "Labelled list" }),
  },
});

export const headingSection = defineType({
  name: "headingSection",
  title: "Report — chapter heading",
  type: "object",
  icon: HashIcon,
  fields: [
    defineField({ name: "eyebrow", title: "Small label above (optional)", type: "localeString" }),
    defineField({ name: "text", title: "Heading", type: "localeString", validation: requireEnglish }),
  ],
  preview: {
    select: { text: "text", eyebrow: "eyebrow" },
    prepare: ({ text, eyebrow }) => ({ title: firstText(text), subtitle: `Chapter heading${eyebrow?.en ? ` · ${eyebrow.en}` : ""}` }),
  },
});

export const proseSection = defineType({
  name: "proseSection",
  title: "Report — paragraphs",
  type: "object",
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: "paras",
      title: "Paragraphs",
      description: MARKUP_HINT,
      type: "array",
      of: [defineArrayMember({ type: "localeText" })],
      validation: (r) => r.min(1),
    }),
  ],
  preview: {
    select: { first: "paras.0.en" },
    prepare: ({ first }) => ({ title: first || "Paragraphs", subtitle: "Paragraphs" }),
  },
});

export const listSection = defineType({
  name: "listSection",
  title: "Report — bullet or numbered list",
  type: "object",
  icon: BlockElementIcon,
  fields: [
    defineField({
      name: "items",
      title: "Items",
      description: MARKUP_HINT,
      type: "array",
      of: [defineArrayMember({ type: "localeText" })],
      validation: (r) => r.min(1),
    }),
    defineField({ name: "ordered", title: "Numbered list", type: "boolean", initialValue: false }),
  ],
  preview: {
    select: { first: "items.0.en", ordered: "ordered" },
    prepare: ({ first, ordered }) => ({ title: first || "List", subtitle: ordered ? "Numbered list" : "Bullet list" }),
  },
});

export const statsSection = defineType({
  name: "statsSection",
  title: "Report — key figures",
  type: "object",
  icon: BulbOutlineIcon,
  fields: [
    defineField({
      name: "items",
      title: "Figures",
      description: "Up to four look best (they sit in one row on desktop).",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "stat",
          fields: [
            defineField({ name: "value", title: "Figure", type: "localeString", description: "e.g. 535 or 41%", validation: requireEnglish }),
            defineField({ name: "label", title: "What it means", type: "localeString", validation: requireEnglish }),
          ],
          preview: { select: { title: "value.en", subtitle: "label.en" } },
        }),
      ],
    }),
  ],
  preview: {
    select: { a: "items.0.value.en", b: "items.0.label.en" },
    prepare: ({ a, b }) => ({ title: a ? `${a} — ${b ?? ""}` : "Key figures", subtitle: "Key figures" }),
  },
});

export const chartSection = defineType({
  name: "chartSection",
  title: "Report — chart or figure image",
  type: "object",
  icon: ChartUpwardIcon,
  fields: [
    imageField("image", "Chart image", { required: true }),
    defineField({ name: "caption", title: "Caption", type: "localeText", description: MARKUP_HINT }),
  ],
  preview: {
    select: { media: "image", caption: "caption.en" },
    prepare: ({ media, caption }) => ({ title: caption || "Chart", subtitle: "Chart", media }),
  },
});

export const tableSection = defineType({
  name: "tableSection",
  title: "Report — table",
  type: "object",
  icon: InlineElementIcon,
  fields: [
    defineField({
      name: "head",
      title: "Column headings",
      type: "array",
      of: [defineArrayMember({ type: "localeString" })],
    }),
    defineField({
      name: "rows",
      title: "Rows",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "row",
          fields: [
            defineField({
              name: "cells",
              title: "Cells (left to right)",
              description: MARKUP_HINT,
              type: "array",
              of: [defineArrayMember({ type: "localeText" })],
            }),
          ],
          preview: { select: { title: "cells.0.en", subtitle: "cells.1.en" } },
        }),
      ],
    }),
    defineField({ name: "note", title: "Note below the table", type: "localeText" }),
  ],
  preview: {
    select: { first: "head.0.en" },
    prepare: ({ first }) => ({ title: first ? `Table: ${first} …` : "Table", subtitle: "Table" }),
  },
});

/** Every section type, in the order they appear in the "Add item" menu. */
export const PROJECT_SECTION_TYPES = [
  "captionSection",
  "imageFullSection",
  "imagePairSection",
  "imagePortraitSection",
  "findingsSection",
  "headingSection",
  "proseSection",
  "listSection",
  "statsSection",
  "chartSection",
  "tableSection",
] as const;

export const sectionTypes = [
  captionSection,
  imageFullSection,
  imagePairSection,
  imagePortraitSection,
  findingsSection,
  headingSection,
  proseSection,
  listSection,
  statsSection,
  chartSection,
  tableSection,
];

export { ProjectsIcon };
