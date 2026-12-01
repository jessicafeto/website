import "server-only";

/**
 * Viewer token used ONLY on the server to read unpublished drafts for preview.
 * Never import this file from a client component.
 */
export const readToken = process.env.SANITY_API_READ_TOKEN || "";
