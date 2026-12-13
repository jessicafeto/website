import "server-only";
import http from "node:http";
import https from "node:https";
import dns from "node:dns";
import net from "node:net";
import zlib from "node:zlib";

/**
 * Fetching a visitor-supplied address safely (SSRF protection).
 *
 * - Only http and https, only ports 80 and 443, no user:password@ in the URL.
 * - Every hostname is resolved by OUR lookup, which refuses private, loopback,
 *   link-local, cloud-metadata and other reserved addresses. Because the check
 *   happens at connect time, a hostname can't pass the check and then resolve
 *   somewhere else (DNS rebinding).
 * - Redirects are followed by hand (max 5) and every hop is checked again.
 * - Time and size limits on every request; bodies are decompressed with a cap.
 */

export class BlockedUrlError extends Error {}

const USER_AGENT =
  "Mozilla/5.0 (compatible; noova-website-checker/1.0; +https://noovadata.com/website-checker)";
const MAX_REDIRECTS = 5;

function ipv4ToInt(ip: string) {
  return ip.split(".").reduce((n, p) => (n << 8) + Number(p), 0) >>> 0;
}
const V4_BLOCKED: [string, number][] = [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
  ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24],
  ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24],
  ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
];
function blockedV4(ip: string) {
  const n = ipv4ToInt(ip);
  return V4_BLOCKED.some(([base, bits]) => {
    const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
    return (n & mask) === (ipv4ToInt(base) & mask);
  });
}
function blockedV6(ip: string) {
  const a = ip.toLowerCase();
  if (a === "::" || a === "::1") return true;
  const mapped = a.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return blockedV4(mapped[1]);
  if (/^::ffff:/.test(a) || /^64:ff9b:/.test(a)) return true; // other mapped / NAT64 forms
  const first = parseInt(a.split(":")[0] || "0", 16);
  if ((first & 0xfe00) === 0xfc00) return true; // fc00::/7 unique local
  if ((first & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
  if ((first & 0xff00) === 0xff00) return true; // multicast
  if (a.startsWith("2001:db8")) return true; // documentation
  return false;
}
export function isBlockedIp(ip: string) {
  const v = net.isIP(ip);
  if (v === 4) return blockedV4(ip);
  if (v === 6) return blockedV6(ip);
  return true;
}

/** Normalise and validate what the visitor typed. Returns null when it isn't a usable public web address. */
export function parsePublicUrl(input: string): URL | null {
  const raw = input.trim();
  if (!raw || raw.length > 400 || /\s/.test(raw)) return null;
  let u: URL;
  try {
    u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (u.username || u.password) return null;
  if (u.port && u.port !== "80" && u.port !== "443") return null;
  const host = u.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (net.isIP(host)) return null; // addresses by name only
  if (!host.includes(".") || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".localhost") || host === "localhost") return null;
  if (!/^[a-z0-9.-]+$/.test(host)) return null;
  u.hash = "";
  return u;
}

/** dns.lookup replacement that refuses non-public addresses at connect time. */
function guardedLookup(
  hostname: string,
  options: dns.LookupOptions,
  callback: (err: NodeJS.ErrnoException | null, address: string | dns.LookupAddress[], family?: number) => void
) {
  dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err, "", 4);
    const list = addresses as dns.LookupAddress[];
    if (!list.length || list.some((a) => isBlockedIp(a.address))) {
      return callback(new BlockedUrlError(`Refused to connect to a non-public address for ${hostname}`), "", 4);
    }
    if (options.all) return callback(null, list);
    callback(null, list[0].address, list[0].family);
  });
}

/** Resolve up front so we can tell the visitor clearly when an address is private. */
export async function assertPublicHost(hostname: string) {
  const list = await dns.promises.lookup(hostname, { all: true });
  if (!list.length || list.some((a) => isBlockedIp(a.address))) throw new BlockedUrlError(hostname);
}

export type SafeResponse = {
  url: string;
  status: number;
  headers: http.IncomingHttpHeaders;
  body: string;
  /** Every URL visited, first to last. */
  chain: string[];
  /** Milliseconds until the final response's headers arrived. */
  ttfbMs: number;
  truncated: boolean;
};

function once(
  url: URL,
  method: "GET" | "HEAD",
  timeoutMs: number,
  maxBytes: number
): Promise<Omit<SafeResponse, "chain" | "url"> & { location?: string }> {
  return new Promise((resolve, reject) => {
    const mod = url.protocol === "https:" ? https : http;
    const started = Date.now();
    const req = mod.request(
      url,
      {
        method,
        lookup: guardedLookup as unknown as typeof dns.lookup,
        headers: {
          "user-agent": USER_AGENT,
          accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "accept-encoding": "gzip, deflate, br",
          "accept-language": "en-GB,en;q=0.8",
        },
        timeout: timeoutMs,
      },
      (res) => {
        const ttfbMs = Date.now() - started;
        const status = res.statusCode ?? 0;
        const location = res.headers.location;
        if (method === "HEAD" || (status >= 300 && status < 400 && location)) {
          res.resume();
          return resolve({ status, headers: res.headers, body: "", ttfbMs, truncated: false, location });
        }
        const enc = String(res.headers["content-encoding"] ?? "").toLowerCase();
        const stream =
          enc === "br" ? res.pipe(zlib.createBrotliDecompress())
          : enc === "gzip" ? res.pipe(zlib.createGunzip())
          : enc === "deflate" ? res.pipe(zlib.createInflate())
          : res;
        const chunks: Buffer[] = [];
        let size = 0;
        let truncated = false;
        stream.on("data", (c: Buffer) => {
          if (truncated) return;
          size += c.length;
          if (size > maxBytes) {
            truncated = true;
            chunks.push(c.subarray(0, c.length - (size - maxBytes)));
            res.destroy();
            stream.emit("end");
            return;
          }
          chunks.push(c);
        });
        stream.on("end", () =>
          resolve({ status, headers: res.headers, body: Buffer.concat(chunks).toString("utf8"), ttfbMs, truncated })
        );
        stream.on("error", (e) => (truncated ? null : reject(e)));
      }
    );
    req.on("timeout", () => req.destroy(new Error("timeout")));
    req.on("error", reject);
    req.end();
  });
}

/** GET (or HEAD) a public URL, following redirects safely. */
export async function safeFetch(
  start: URL,
  opts: { method?: "GET" | "HEAD"; timeoutMs?: number; maxBytes?: number } = {}
): Promise<SafeResponse> {
  const method = opts.method ?? "GET";
  const timeoutMs = opts.timeoutMs ?? 10_000;
  const maxBytes = opts.maxBytes ?? 2_500_000;
  let url = start;
  const chain = [url.toString()];
  for (let hop = 0; ; hop++) {
    const r = await once(url, method, timeoutMs, maxBytes);
    if (r.status >= 300 && r.status < 400 && r.location) {
      if (hop >= MAX_REDIRECTS) throw new Error("too many redirects");
      const next = parsePublicUrl(new URL(r.location, url).toString());
      if (!next) throw new BlockedUrlError("redirect to a non-public address");
      url = next;
      chain.push(url.toString());
      continue;
    }
    return { url: url.toString(), status: r.status, headers: r.headers, body: r.body, chain, ttfbMs: r.ttfbMs, truncated: r.truncated };
  }
}
