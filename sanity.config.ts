/**
 * The noova content dashboard (Sanity Studio).
 *
 * It runs on Sanity's own hosting (https://<studioHost>.sanity.studio, see
 * sanity.cli.ts) rather than inside the website, and noovadata.com/admin
 * redirects there. Run it locally with `npm run studio`; publish changes to
 * the dashboard itself with `npm run studio:deploy`.
 *
 * Only SANITY_STUDIO_* environment variables reach the Studio.
 */
import { defineConfig, buildLegacyTheme } from "sanity";
import { structureTool } from "sanity/structure";
import { presentationTool, defineLocations } from "sanity/presentation";
import { visionTool } from "@sanity/vision";
import { apiVersion } from "./sanity/env";
import { schemaTypes, SINGLETON_TYPES } from "./sanity/schemaTypes";
import { structure } from "./sanity/structure";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || "";
const dataset = process.env.SANITY_STUDIO_DATASET || "production";
/** The website the Preview tab shows (http://localhost:3000 while developing). */
const previewOrigin = process.env.SANITY_STUDIO_PREVIEW_URL || "https://noovadata.com";

const theme = buildLegacyTheme({
  "--black": "#1a1917",
  "--white": "#faf8f3",
  "--brand-primary": "#7a2e2e",
  "--default-button-primary-color": "#7a2e2e",
  "--state-info-color": "#7a2e2e",
  "--focus-color": "#97524f",
});

export default defineConfig({
  name: "noova",
  title: "noova",
  projectId,
  dataset,
  theme,
  schema: {
    types: schemaTypes,
    // Singletons (Homepage, About, Contact, Website settings) can't be created twice.
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLETON_TYPES.includes(schemaType)),
  },
  document: {
    // Singletons can be edited and published, but not duplicated or deleted.
    actions: (actions, { schemaType }) =>
      SINGLETON_TYPES.includes(schemaType)
        ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
        : actions,
  },
  plugins: [
    structureTool({ title: "Content", structure }),
    presentationTool({
      title: "Preview",
      allowOrigins: [previewOrigin, "http://localhost:*"],
      previewUrl: {
        origin: previewOrigin,
        initial: "/",
        previewMode: { enable: "/api/draft-mode/enable", disable: "/api/draft-mode/disable" },
      },
      // "Used on these pages" links in each document.
      resolve: {
        locations: {
          homepage: defineLocations({ message: "The homepage", locations: [{ title: "Homepage", href: "/" }] }),
          about: defineLocations({ locations: [{ title: "Studio page", href: "/studio" }] }),
          contact: defineLocations({ locations: [{ title: "Homepage contact form", href: "/#contact" }] }),
          event: defineLocations({ locations: [{ title: "Events page", href: "/events" }] }),
          siteSettings: defineLocations({ message: "Every page (navigation & footer)", locations: [{ title: "Homepage", href: "/" }] }),
          service: defineLocations({
            select: { title: "name.en", slug: "slug.current" },
            resolve: (doc) => ({
              locations: doc?.slug ? [{ title: doc.title || "Service", href: `/${doc.slug}` }, { title: "Homepage", href: "/" }] : [],
            }),
          }),
          project: defineLocations({
            select: { title: "title", slug: "slug.current" },
            resolve: (doc) => ({
              locations: doc?.slug ? [{ title: doc.title || "Project", href: `/work/${doc.slug}` }, { title: "Homepage", href: "/#work" }] : [],
            }),
          }),
          post: defineLocations({
            select: { title: "title", slug: "slug.current", language: "language" },
            resolve: (doc) => ({
              locations: doc?.slug
                ? [{ title: doc.title || "Article", href: `${doc.language === "sq" ? "/sq" : ""}/insights/${doc.slug}` }]
                : [],
            }),
          }),
        },
      },
    }),
    // Query playground — handy for troubleshooting. Only visible to logged-in editors.
    visionTool({ defaultApiVersion: apiVersion, title: "Query" }),
  ],
});
