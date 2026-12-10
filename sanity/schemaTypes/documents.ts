import { defineArrayMember, defineField, defineType } from "sanity";
import {
  CogIcon,
  HomeIcon,
  CaseIcon,
  ProjectsIcon,
  UsersIcon,
  EnvelopeIcon,
  DocumentTextIcon,
  UserIcon,
  CalendarIcon,
} from "@sanity/icons";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { requireEnglish } from "./locale";
import { imageField } from "./shared";
import { PROJECT_SECTION_TYPES } from "./sections";

/** Addresses that already belong to a fixed page; a service can't use them. */
const RESERVED_SLUGS = [
  "admin", "api", "work", "events", "studio", "story", "privacy", "cookies", "insights",
  "brand-growth-audit", "audit", "en", "sq",
];

/* ────────────────────────────────────────────────────────────────────────────
 * Global website settings (one document)
 * ──────────────────────────────────────────────────────────────────────────── */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Website settings",
  type: "document",
  icon: CogIcon,
  groups: [
    { name: "brand", title: "Brand", default: true },
    { name: "navigation", title: "Navigation" },
    { name: "footer", title: "Footer" },
    { name: "seo", title: "Default SEO" },
  ],
  fields: [
    defineField({ name: "brandName", title: "Brand name", type: "string", group: "brand", initialValue: "noova", validation: (r) => r.required() }),
    imageField("logo", "Logo (dark, for light backgrounds)", { group: "brand", description: "Used in the top navigation bar. A transparent PNG or SVG." }),
    imageField("logoLight", "Logo (white, for dark backgrounds)", { group: "brand", description: "Used over the homepage photograph and in the footer." }),

    defineField({
      name: "navigation",
      title: "Top navigation links",
      type: "array",
      group: "navigation",
      description: "Shown in the bar at the top of every page, numbered automatically (01, 02, …). Drag to reorder.",
      of: [defineArrayMember({ type: "link" })],
    }),
    defineField({ name: "headerCta", title: "Top-right button", type: "link", group: "navigation" }),

    defineField({ name: "footerTagline", title: "Footer tagline", type: "localeString", group: "footer", validation: requireEnglish }),
    defineField({ name: "footerDescription", title: "Footer description", type: "localeText", group: "footer" }),
    defineField({ name: "footerNavHeading", title: "Navigation column heading", type: "localeString", group: "footer" }),
    defineField({ name: "footerLinks", title: "Footer navigation links", type: "array", group: "footer", of: [defineArrayMember({ type: "link" })] }),
    defineField({ name: "footerConnectHeading", title: "Social column heading", type: "localeString", group: "footer" }),
    defineField({ name: "copyright", title: "Copyright line", type: "localeString", group: "footer" }),
    defineField({ name: "studioLabel", title: "Studio label (bottom right)", type: "localeString", group: "footer" }),
    defineField({ name: "footerNote", title: "Small note (bottom)", type: "localeText", group: "footer", description: "e.g. the AI-imagery disclosure." }),

    defineField({ name: "seoTitle", title: "Default page title", type: "localeString", group: "seo", description: "Used for the homepage and whenever a page has no title of its own.", validation: requireEnglish }),
    defineField({ name: "seoDescription", title: "Default meta description", type: "localeText", group: "seo" }),
    defineField({ name: "seoShareDescription", title: "Default sharing description", type: "localeText", group: "seo", description: "Shown when the site is shared on social media." }),
    imageField("seoImage", "Default sharing image", { group: "seo", description: "1200 × 630 px works best." }),
  ],
  preview: { prepare: () => ({ title: "Website settings" }) },
});

/* ────────────────────────────────────────────────────────────────────────────
 * Homepage (one document)
 * ──────────────────────────────────────────────────────────────────────────── */
export const homepage = defineType({
  name: "homepage",
  title: "Homepage",
  type: "document",
  icon: HomeIcon,
  groups: [
    { name: "hero", title: "Hero", default: true },
    { name: "intro", title: "Introduction & pillars" },
    { name: "work", title: "Featured projects" },
    { name: "clients", title: "Clients & banner" },
    { name: "founder", title: "Founder" },
    { name: "closing", title: "Closing CTA" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "heroNote", title: "Small line above the headline", type: "localeString", group: "hero", description: "e.g. Brand & innovation studio · London & Tirana." }),
    defineField({ name: "heroIntro", title: "Headline", type: "localeText", group: "hero", description: "The large line. Keep it short: under eight words reads best.", validation: requireEnglish }),
    defineField({ name: "heroLead", title: "Supporting sentence", type: "localeText", group: "hero", description: "One or two sentences under the headline." }),
    defineField({ name: "heroPrimaryCta", title: "First button (filled)", type: "link", group: "hero" }),
    defineField({ name: "heroSecondaryCta", title: "Second button (outline)", type: "link", group: "hero" }),
    // No longer shown on the site (the hero became white and typographic on
    // 2 Dec 2026). Kept hidden so stored content is not flagged as unknown.
    { ...imageField("heroImage", "Old hero photograph", { group: "hero" }), hidden: true },
    defineField({ name: "heroServices", title: "Old service words", type: "array", group: "hero", hidden: true, of: [defineArrayMember({ type: "localeString" })] }),

    defineField({ name: "introLabel", title: "Small label", type: "localeString", group: "intro" }),
    defineField({ name: "introHeading", title: "Heading", type: "localeString", group: "intro", validation: requireEnglish }),
    defineField({ name: "introText", title: "Introduction", type: "localeText", group: "intro" }),
    defineField({ name: "introCta", title: "Button", type: "link", group: "intro", description: "Under the introduction. Usually \"See our services\" → /services." }),
    defineField({
      name: "pillars",
      title: "Pillars",
      type: "array",
      group: "intro",
      description: "noova's services, numbered in this order. The homepage shows number, name and image; the Services page also shows what's included and how it's measured. Drag to reorder.",
      of: [
        defineArrayMember({
          type: "object",
          name: "pillar",
          fields: [
            defineField({ name: "title", title: "Title", type: "localeString", validation: requireEnglish }),
            defineField({ name: "description", title: "Description", type: "localeText", description: "One sentence. Only what you can show work for." }),
            defineField({ name: "deliverables", title: "What's included", type: "localeStringList", description: "Plain keywords, one per line, e.g. \"Logo & visual identity\". Shown on the Services page." }),
            defineField({ name: "measure", title: "How we measure it", type: "localeString", description: "One short line, e.g. \"Visits, enquiries and bookings, tracked from launch.\"" }),
            imageField("image", "Image", { description: "From real work. Until one is added, the card shows a plain placeholder. Landscape, cropped to 3 : 2 (e.g. 1800 × 1200 px or larger); set the hotspot to choose the crop." }),
            defineField({ name: "link", title: "Links to", type: "link" }),
          ],
          preview: { select: { title: "title.en", media: "image" } },
        }),
      ],
    }),
    // Replaced by Pillars on 2 Dec 2026. Hidden so stored content isn't flagged.
    defineField({
      name: "featuredServices",
      title: "Old featured services",
      type: "array",
      group: "intro",
      hidden: true,
      of: [defineArrayMember({ type: "reference", to: [{ type: "service" }] })],
    }),

    defineField({ name: "workLabel", title: "Heading", type: "localeString", group: "work", description: "Shown large and split across the width, e.g. “Recent work”." }),
    defineField({ name: "workIntroA", title: "Left line", type: "localeText", group: "work" }),
    defineField({ name: "workIntroB", title: "Right line", type: "localeText", group: "work" }),
    defineField({ name: "workCta", title: "Button", type: "link", group: "work", description: "Under the projects. Usually “View all work” → /work." }),
    defineField({
      name: "featuredProjects",
      title: "Featured projects",
      type: "array",
      group: "work",
      description: "Projects shown on the homepage, in this order. Leave empty to show every project switched to “Featured project”.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "project" }] })],
      validation: (r) => r.unique(),
    }),

    defineField({ name: "clientsLabel", title: "Label", type: "localeString", group: "clients" }),
    defineField({ name: "clients", title: "Client names", type: "array", group: "clients", description: "Shown under the headline as a quiet line of names beside the label.", of: [defineArrayMember({ type: "string" })] }),
    imageField("bannerImage", "Banner photograph", { group: "clients", description: "Full width, 440 px tall (360 px on phones). The text sits on the left, so put the subject on the right third and keep the left calm and mid-to-dark. Wide landscape, at least 2400 px wide. Set the hotspot on the subject." }),
    defineField({ name: "bannerText", title: "Banner text", type: "localeText", group: "clients", description: "Short lines, one per line. Shown in capitals over the photo." }),
    defineField({ name: "bannerCta", title: "Banner link", type: "link", group: "clients", hidden: true }),

    imageField("founderImage", "Founder portrait", { group: "founder" }),
    defineField({ name: "founderLabel", title: "Small label", type: "localeString", group: "founder" }),
    defineField({ name: "founderHeadingA", title: "Heading — first line", type: "localeString", group: "founder" }),
    defineField({ name: "founderHeadingB", title: "Heading — second line", type: "localeString", group: "founder" }),
    defineField({ name: "founderParagraphs", title: "Paragraphs", type: "array", group: "founder", of: [defineArrayMember({ type: "localeText" })] }),
    defineField({ name: "founderCta", title: "Link", type: "link", group: "founder" }),

    defineField({ name: "seo", title: "SEO & sharing", type: "seo", group: "seo", description: "Leave empty to use the defaults from Website settings." }),
  ],
  preview: { prepare: () => ({ title: "Homepage" }) },
});

/* ────────────────────────────────────────────────────────────────────────────
 * Services (/branding, /websites, …)
 * ──────────────────────────────────────────────────────────────────────────── */
export const service = defineType({
  name: "service",
  title: "Service",
  type: "document",
  icon: CaseIcon,
  orderings: [orderRankOrdering],
  groups: [
    { name: "card", title: "Homepage card", default: true },
    { name: "page", title: "Service page" },
    { name: "packages", title: "Packages" },
    { name: "details", title: "What's inside & FAQ" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    orderRankField({ type: "service" }),
    defineField({ name: "name", title: "Service name", type: "localeString", group: ["card", "page"], description: "e.g. Branding. Used on the service page.", validation: requireEnglish }),
    defineField({
      name: "slug",
      title: "Page address",
      type: "slug",
      group: "page",
      description: "The web address: noovadata.com/<this>. Changing it breaks old links — avoid once published.",
      options: { source: "name.en", maxLength: 48 },
      validation: (r) =>
        r.required().custom((s) =>
          s?.current && RESERVED_SLUGS.includes(s.current) ? "This address is already used by another page." : true,
        ),
    }),
    defineField({ name: "cardTitle", title: "Card title", type: "localeString", group: "card", description: "Short title on the homepage card (e.g. Brand). Leave empty to use the service name." }),
    defineField({ name: "cardDescription", title: "Card description", type: "localeText", group: "card", validation: requireEnglish }),
    imageField("cardImage", "Card image", { group: "card", required: true, description: "Portrait image (4:5)." }),

    defineField({ name: "eyebrow", title: "Small label above the headline", type: "localeString", group: "page", description: "e.g. Engagement 01" }),
    defineField({ name: "headline", title: "Headline", type: "localeString", group: "page", validation: requireEnglish }),
    defineField({ name: "summary", title: "Offer summary (under the headline)", type: "localeText", group: "page", validation: requireEnglish }),
    imageField("heroImage", "Hero image", { group: "page", required: true }),
    defineField({ name: "inShort", title: "“In short” paragraph", type: "localeText", group: "page" }),

    defineField({ name: "duration", title: "Duration", type: "localeString", group: "packages", description: "e.g. 6–8 weeks" }),
    defineField({ name: "availability", title: "Availability", type: "localeString", group: "packages", description: "e.g. Limited monthly availability" }),
    defineField({
      name: "tiers",
      title: "Packages",
      type: "array",
      group: "packages",
      of: [
        defineArrayMember({
          type: "object",
          name: "tier",
          fields: [
            defineField({ name: "name", title: "Package name", type: "localeString", validation: requireEnglish }),
            defineField({ name: "price", title: "Price", type: "localeString", description: "e.g. From £1,800", validation: requireEnglish }),
            defineField({ name: "summary", title: "One-line summary", type: "localeText" }),
            defineField({ name: "builds", title: "Builds on (optional)", type: "localeString", description: "Name of the smaller package this one includes. Shows “Everything in …, plus:”." }),
            defineField({ name: "scope", title: "What's included", type: "localeStringList" }),
            defineField({ name: "featured", title: "Mark as “Most chosen”", type: "boolean", initialValue: false }),
          ],
          preview: { select: { title: "name.en", subtitle: "price.en" } },
        }),
      ],
    }),

    defineField({
      name: "includes",
      title: "What's inside",
      type: "array",
      group: "details",
      of: [
        defineArrayMember({
          type: "object",
          name: "group",
          fields: [
            defineField({ name: "label", title: "Group heading", type: "localeString", validation: requireEnglish }),
            defineField({ name: "items", title: "Items", type: "localeStringList" }),
          ],
          preview: { select: { title: "label.en" } },
        }),
      ],
    }),
    defineField({
      name: "faqs",
      title: "Frequently asked questions",
      type: "array",
      group: "details",
      of: [
        defineArrayMember({
          type: "object",
          name: "faq",
          fields: [
            defineField({ name: "q", title: "Question", type: "localeString", validation: requireEnglish }),
            defineField({ name: "a", title: "Answer", type: "localeText", validation: requireEnglish }),
          ],
          preview: { select: { title: "q.en", subtitle: "a.en" } },
        }),
      ],
    }),
    defineField({ name: "seo", title: "SEO & sharing", type: "seo", group: "seo" }),
  ],
  preview: {
    select: { title: "name.en", subtitle: "slug.current", media: "cardImage" },
    prepare: ({ title, subtitle, media }) => ({ title, subtitle: subtitle ? `/${subtitle}` : "No address yet", media }),
  },
});

/* ────────────────────────────────────────────────────────────────────────────
 * Portfolio / case studies (/work/<slug>)
 * ──────────────────────────────────────────────────────────────────────────── */
export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  icon: ProjectsIcon,
  orderings: [
    orderRankOrdering,
    { title: "Publication date, newest first", name: "dateDesc", by: [{ field: "publishedAt", direction: "desc" }] },
  ],
  groups: [
    { name: "basics", title: "Basics", default: true },
    { name: "story", title: "Story" },
    { name: "sections", title: "Page sections & gallery" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    orderRankField({ type: "project" }),
    defineField({ name: "title", title: "Project title", type: "string", group: "basics", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Page address",
      type: "slug",
      group: "basics",
      description: "noovadata.com/work/<this>. Click Generate. Avoid changing it once published.",
      options: { source: "title", maxLength: 48 },
      validation: (r) => r.required(),
    }),
    defineField({ name: "client", title: "Client", type: "string", group: "basics" }),
    defineField({
      name: "kind",
      title: "Type of project",
      type: "string",
      group: "basics",
      description: "Shown on the Work page, so concept and self-initiated work is never mistaken for client work.",
      options: {
        list: [
          { title: "Client project", value: "client" },
          { title: "Concept (not for a real client)", value: "concept" },
          { title: "Independent research", value: "research" },
        ],
        layout: "radio",
      },
      initialValue: "client",
      validation: (r) => r.required(),
    }),
    defineField({ name: "year", title: "Year", type: "string", group: "basics", description: "e.g. 2025, or 2025–present. Shown on the Work page and in the project's facts. Leave empty to hide." }),
    defineField({ name: "location", title: "Location", type: "localeString", group: "basics", description: "e.g. London, United Kingdom. Leave empty to hide." }),
    defineField({ name: "industry", title: "Industry", type: "localeString", group: "basics", validation: requireEnglish }),
    defineField({ name: "category", title: "Discipline line", type: "localeString", group: "basics", description: "Shown under the title on the project page, e.g. Brand Identity & Creative Direction.", validation: requireEnglish }),
    defineField({ name: "shortDescription", title: "Short description", type: "localeString", group: "basics", description: "One line under the project name on the homepage, e.g. Aesthetics · Branding, Creative & Social.", validation: requireEnglish }),
    imageField("featuredImage", "Featured image", { group: "basics", required: true, description: "The full-screen opening image of the project page. Landscape, at least 2400 px wide." }),
    imageField("cardImage", "Homepage tile image (optional)", { group: "basics", description: "Leave empty to use the featured image. Cropped to 4:3." }),
    defineField({ name: "projectUrl", title: "Project URL", type: "url", group: "basics", description: "The live website, if there is one. Shown in the snapshot." }),
    defineField({ name: "publishedAt", title: "Publication date", type: "date", group: "basics", initialValue: () => new Date().toISOString().slice(0, 10) }),
    defineField({ name: "featured", title: "Featured project", type: "boolean", group: "basics", initialValue: false, description: "Shows the project on the homepage (when the homepage's own Featured projects list is empty)." }),

    defineField({ name: "overviewHeading", title: "Project overview — heading", type: "localeString", group: "story", validation: requireEnglish }),
    defineField({ name: "overview", title: "Project overview", type: "localeText", group: "story", validation: requireEnglish }),
    defineField({ name: "services", title: "Services", type: "localeStringList", group: "story" }),
    defineField({ name: "timeline", title: "Timeline", type: "localeString", group: "story", description: "Leave empty to hide." }),
    defineField({ name: "deliverables", title: "Deliverables", type: "localeStringList", group: "story" }),
    defineField({ name: "challenge", title: "Challenge", type: "localeText", group: "story", description: "Optional. Each of these four shows as its own short section when filled in." }),
    defineField({ name: "strategy", title: "Strategy", type: "localeText", group: "story" }),
    defineField({ name: "execution", title: "Execution", type: "localeText", group: "story" }),
    defineField({ name: "results", title: "Results", type: "localeText", group: "story" }),

    defineField({
      name: "sections",
      title: "Page sections",
      type: "array",
      group: "sections",
      description: "Text and image blocks shown in order down the page. Add, drag to reorder, or remove.",
      of: PROJECT_SECTION_TYPES.map((t) => defineArrayMember({ type: t })),
    }),
    defineField({
      name: "gallery",
      title: "Additional gallery images",
      type: "array",
      group: "sections",
      description: "Extra images shown full-width after the sections. Drag several files in at once.",
      options: { layout: "grid" },
      of: [defineArrayMember({ type: "image", options: { hotspot: true }, fields: [defineField({ name: "alt", title: "Alt text", type: "localeString" })] })],
    }),
    imageField("finalImage", "Closing image (optional)", { group: "sections" }),

    defineField({ name: "seo", title: "SEO & sharing", type: "seo", group: "seo" }),
  ],
  preview: {
    select: { title: "title", subtitle: "shortDescription.en", media: "featuredImage", featured: "featured" },
    prepare: ({ title, subtitle, media, featured }) => ({ title: `${featured ? "★ " : ""}${title}`, subtitle, media }),
  },
});

/* ────────────────────────────────────────────────────────────────────────────
 * About (/studio) and Contact (one document each)
 * ──────────────────────────────────────────────────────────────────────────── */
export const about = defineType({
  name: "about",
  title: "About (Studio page)",
  type: "document",
  icon: UsersIcon,
  fields: [
    defineField({ name: "eyebrow", title: "Small label", type: "localeString" }),
    defineField({ name: "headline", title: "Headline", type: "localeString", validation: requireEnglish }),
    defineField({ name: "intro", title: "Company introduction", type: "localeText", validation: requireEnglish }),
    defineField({
      name: "sections",
      title: "Philosophy & approach",
      type: "array",
      description: "Heading + paragraph sections down the page. Drag to reorder.",
      of: [
        defineArrayMember({
          type: "object",
          name: "aboutSection",
          fields: [
            defineField({ name: "heading", title: "Heading", type: "localeString", validation: requireEnglish }),
            defineField({ name: "body", title: "Text", type: "localeText", validation: requireEnglish }),
          ],
          preview: { select: { title: "heading.en", subtitle: "body.en" } },
        }),
      ],
    }),
    defineField({
      name: "values",
      title: "Company values (optional)",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "value",
          fields: [
            defineField({ name: "title", title: "Value", type: "localeString", validation: requireEnglish }),
            defineField({ name: "description", title: "Description", type: "localeText" }),
          ],
          preview: { select: { title: "title.en", subtitle: "description.en" } },
        }),
      ],
    }),
    defineField({ name: "valuesHeading", title: "Values heading", type: "localeString", hidden: ({ parent }) => !parent?.values?.length }),
    defineField({
      name: "images",
      title: "Images (optional)",
      type: "array",
      description: "Shown full-width after the text.",
      options: { layout: "grid" },
      of: [defineArrayMember({ type: "image", options: { hotspot: true }, fields: [defineField({ name: "alt", title: "Alt text", type: "localeString" })] })],
    }),
    defineField({ name: "storyLink", title: "Link to the founder's story", type: "link" }),
    defineField({ name: "seo", title: "SEO & sharing", type: "seo" }),
  ],
  preview: { prepare: () => ({ title: "About (Studio page)" }) },
});

export const contact = defineType({
  name: "contact",
  title: "Contact",
  type: "document",
  icon: EnvelopeIcon,
  fields: [
    defineField({ name: "email", title: "Contact email", type: "string", validation: (r) => r.required().email() }),
    defineField({ name: "heading", title: "Contact heading", type: "localeString", description: "The large heading above the contact form.", validation: requireEnglish }),
    defineField({ name: "intro", title: "Contact introduction", type: "localeText" }),
    defineField({ name: "buttonLabel", title: "Form button text", type: "localeString" }),
    defineField({ name: "location", title: "Location line", type: "localeString", description: "Shown under the form, e.g. London · United Kingdom" }),
    defineField({
      name: "socials",
      title: "Social media",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "social",
          fields: [
            defineField({ name: "label", title: "Platform", type: "string", description: "e.g. Instagram", validation: (r) => r.required() }),
            defineField({ name: "url", title: "Profile URL", type: "url", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "label", subtitle: "url" } },
        }),
      ],
    }),
    defineField({
      name: "offices",
      title: "Studios / addresses",
      type: "array",
      description: "Shown in the footer.",
      of: [
        defineArrayMember({
          type: "object",
          name: "office",
          fields: [
            defineField({ name: "city", title: "City", type: "localeString", validation: requireEnglish }),
            defineField({ name: "address", title: "Address", type: "text", rows: 4, description: "One line per row." }),
          ],
          preview: { select: { title: "city.en", subtitle: "address" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Contact" }) },
});

/* ────────────────────────────────────────────────────────────────────────────
 * Insights (blog)
 * ──────────────────────────────────────────────────────────────────────────── */
export const author = defineType({
  name: "author",
  title: "Author",
  type: "document",
  icon: UserIcon,
  fields: [
    defineField({ name: "name", title: "Name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "role", title: "Role", type: "string" }),
    imageField("image", "Photo"),
  ],
  preview: { select: { title: "name", subtitle: "role", media: "image" } },
});

export const post = defineType({
  name: "post",
  title: "Article",
  type: "document",
  icon: DocumentTextIcon,
  orderings: [{ title: "Publication date, newest first", name: "dateDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  fields: [
    defineField({
      name: "language",
      title: "Language",
      type: "string",
      options: { list: [{ title: "English", value: "en" }, { title: "Albanian (Shqip)", value: "sq" }], layout: "radio", direction: "horizontal" },
      initialValue: "en",
      validation: (r) => r.required(),
    }),
    defineField({ name: "title", title: "Article title", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Page address",
      type: "slug",
      description: "noovadata.com/insights/<this>. Click Generate.",
      options: { source: "title", maxLength: 80 },
      validation: (r) => r.required(),
    }),
    defineField({ name: "excerpt", title: "Short summary", type: "text", rows: 3, description: "Shown in the article list." }),
    imageField("featuredImage", "Featured image"),
    defineField({ name: "author", title: "Author", type: "reference", to: [{ type: "author" }] }),
    defineField({ name: "publishedAt", title: "Publication date", type: "datetime", initialValue: () => new Date().toISOString(), validation: (r) => r.required() }),
    defineField({
      name: "body",
      title: "Article",
      type: "array",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Paragraph", value: "normal" },
            { title: "Heading", value: "h2" },
            { title: "Sub-heading", value: "h3" },
            { title: "Quote", value: "blockquote" },
          ],
        }),
        defineArrayMember({ type: "image", options: { hotspot: true }, fields: [defineField({ name: "alt", title: "Alt text", type: "string" }), defineField({ name: "caption", title: "Caption", type: "string" })] }),
      ],
    }),
    defineField({ name: "seo", title: "SEO & sharing", type: "seo" }),
  ],
  preview: {
    select: { title: "title", date: "publishedAt", language: "language", media: "featuredImage" },
    prepare: ({ title, date, language, media }) => ({
      title,
      subtitle: `${(language ?? "en").toUpperCase()} · ${date ? new Date(date).toLocaleDateString("en-GB") : "No date"}`,
      media,
    }),
  },
});

/** An event noova planned or ran. Listed on /events, newest first. */
export const event = defineType({
  name: "event",
  title: "Event",
  type: "document",
  icon: CalendarIcon,
  fields: [
    defineField({ name: "title", title: "Event name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "client", title: "Client", type: "string", description: "Who the event was for, e.g. intellimation.ai." }),
    defineField({ name: "dateLabel", title: "Date (as shown)", type: "localeString", description: "e.g. April 2025, or Summer 2025.", validation: requireEnglish }),
    defineField({ name: "sortDate", title: "Date (for ordering)", type: "date", description: "Any day in the month is fine. Events are listed newest first.", validation: (r) => r.required() }),
    defineField({ name: "location", title: "Location", type: "localeString", description: "e.g. Hilton London." }),
    defineField({ name: "format", title: "Format", type: "localeString", description: "e.g. Hosted summit, Invitation-only dinner." }),
    defineField({ name: "description", title: "Description", type: "localeText", description: "Two or three sentences. Only facts you can stand behind." }),
    defineField({ name: "role", title: "What noova did", type: "localeStringList", description: "Short items, e.g. Invitations, RSVP tracking." }),
    imageField("image", "Image (optional)", { description: "Shown beside the event. Leave empty for a text-only entry." }),
    defineField({ name: "project", title: "Related project", type: "reference", to: [{ type: "project" }], description: "Optional: links to the client's case study." }),
  ],
  orderings: [{ title: "Newest first", name: "dateDesc", by: [{ field: "sortDate", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "dateLabel.en", media: "image" } },
});

export const SINGLETON_TYPES = ["siteSettings", "homepage", "about", "contact"];
