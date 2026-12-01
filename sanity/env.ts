/**
 * Sanity connection settings, read from environment variables.
 *
 * The project ID and dataset are public (they appear in every Sanity API URL),
 * so they use the NEXT_PUBLIC_ prefix and are safe in the browser bundle.
 * Tokens are NOT read here — see sanity/lib/token.ts (server only).
 *
 * When NEXT_PUBLIC_SANITY_PROJECT_ID is not set, the site keeps working from the
 * JSON content in /content and /messages (see lib/cms/fallback.ts), so a build
 * never breaks because the CMS isn't connected yet.
 */
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-10-01";

/** The hosted Sanity Studio (content dashboard). noovadata.com/admin redirects here. */
export const studioUrl = process.env.NEXT_PUBLIC_SANITY_STUDIO_URL || "https://noova-studio.sanity.studio";

export const isSanityConfigured = Boolean(projectId);
