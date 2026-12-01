/**
 * Turns on preview (draft mode) — called by the Studio's Preview tab only.
 * The Studio passes a short-lived secret that is checked against Sanity with
 * the server-side viewer token, so nobody can switch on draft mode (and see
 * unpublished content) by guessing this URL.
 */
import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { client } from "@/sanity/lib/client";
import { readToken } from "@/sanity/lib/token";

const handler = readToken
  ? defineEnableDraftMode({ client: client.withConfig({ token: readToken }) })
  : null;

export async function GET(request: Request) {
  if (!handler) {
    return new Response("Preview is not set up: add SANITY_API_READ_TOKEN to the environment.", { status: 503 });
  }
  return handler.GET(request);
}
