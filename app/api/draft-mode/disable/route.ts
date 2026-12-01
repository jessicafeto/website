import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

/** Leaves preview mode and returns to the published site. */
export async function GET(request: NextRequest) {
  (await draftMode()).disable();
  const back = request.nextUrl.searchParams.get("redirect") || "/";
  // Only allow same-site paths.
  const safe = back.startsWith("/") && !back.startsWith("//") ? back : "/";
  return NextResponse.redirect(new URL(safe, request.url));
}
