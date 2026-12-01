/**
 * Publish webhook. Sanity calls this every time content is published,
 * unpublished or deleted; it clears the cached Sanity content so the live site
 * shows the change on the next visit — no redeploy needed.
 *
 * Requests are signed by Sanity with SANITY_REVALIDATE_SECRET; anything
 * unsigned or wrongly signed is rejected.
 */
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { SANITY_TAG } from "@/sanity/lib/fetch";

export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ message: "SANITY_REVALIDATE_SECRET is not set" }, { status: 500 });
  }
  try {
    const { isValidSignature, body } = await parseBody<{ _type?: string; slug?: string }>(req, secret, true);
    if (!isValidSignature) {
      return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
    }
    // The site is small: refresh everything that came from Sanity.
    revalidateTag(SANITY_TAG);
    return NextResponse.json({ revalidated: true, type: body?._type ?? null, now: Date.now() });
  } catch (err) {
    console.error("[revalidate]", err);
    return NextResponse.json({ message: "Bad request" }, { status: 400 });
  }
}
