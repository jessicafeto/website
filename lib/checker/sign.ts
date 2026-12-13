import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Report } from "./types";

/**
 * The report is never stored. When a visitor asks for the PDF, their browser
 * sends the report back with this signature, so the PDF can only ever contain
 * results our server produced (nobody can email a doctored "noova report").
 * Signatures expire after a day.
 */
const TTL_MS = 24 * 60 * 60 * 1000;

function key(): string | null {
  const s = process.env.AUDIT_TOKEN_SECRET;
  if (s && s.length >= 32) return s;
  return process.env.NODE_ENV !== "production" ? "dev-only-checker-secret-do-not-use-in-production" : null;
}

const mac = (body: string, k: string) => createHmac("sha256", k).update(`checker.v1.${body}`).digest("base64url");

export function signReport(r: Report): string {
  const k = key();
  return k ? mac(JSON.stringify(r), k) : "";
}

export function verifyReport(r: unknown, sig: unknown): r is Report {
  const k = key();
  if (!k || typeof sig !== "string" || !r || typeof r !== "object") return false;
  const expected = Buffer.from(mac(JSON.stringify(r), k));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  const at = Date.parse((r as Report).checkedAt);
  return Number.isFinite(at) && Date.now() - at < TTL_MS;
}
