#!/usr/bin/env node
/**
 * Runs lib/cms/mapping.test.ts against a fake Sanity that serves the documents
 * the import script builds (dry run). No network, no credentials needed.
 */
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const CACHE = join(ROOT, ".next/cache");

execFileSync("node", [join(ROOT, "scripts/sanity-import.mjs"), "--dry-run"], { stdio: "inherit" });
const docs = JSON.parse(readFileSync(join(CACHE, "sanity-import-dry-run.json"), "utf8"));

// A fake sanityFetch that answers the site's queries from the dry-run documents.
const fakeFetch = `
const DOCS = ${JSON.stringify(docs)};
const published = DOCS.filter((d) => !d._id.startsWith("drafts."));
const byRank = (a, b) => (a.orderRank < b.orderRank ? -1 : 1);
export const SANITY_TAG = "sanity";
export async function sanityFetch(query) {
  const one = query.match(/_id == "([^"]+)"/);
  if (one) {
    const d = published.find((x) => x._id === one[1]);
    if (!d) return null;
    if (d._id === "homepage") {
      return { ...d, featuredServiceIds: d.featuredServices.map((r) => r._ref), featuredProjectIds: d.featuredProjects.map((r) => r._ref) };
    }
    return d;
  }
  if (query.includes('_type == "service"')) return published.filter((d) => d._type === "service").sort(byRank);
  if (query.includes('_type == "project"')) return published.filter((d) => d._type === "project").sort(byRank);
  if (query.includes('_type == "post"')) return [];
  throw new Error("Unexpected query: " + query);
}`;

await build({
  entryPoints: [join(ROOT, "lib/cms/mapping.test.ts")],
  bundle: true,
  platform: "node",
  format: "esm",
  outfile: join(CACHE, "cms-test.mjs"),
  logLevel: "warning",
  define: {
    "process.env.NEXT_PUBLIC_SANITY_PROJECT_ID": '"testproj"',
    "process.env.NEXT_PUBLIC_SANITY_DATASET": '"production"',
  },
  plugins: [
    {
      name: "aliases",
      setup(b) {
        b.onResolve({ filter: /^server-only$/ }, () => ({ path: "server-only", namespace: "stub" }));
        b.onResolve({ filter: /^@\/sanity\/lib\/fetch$/ }, () => ({ path: "fetch", namespace: "fake" }));
        b.onResolve({ filter: /^@\// }, (a) => b.resolve("./" + a.path.slice(2), { resolveDir: ROOT, kind: a.kind }));
        b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: "", loader: "js" }));
        b.onLoad({ filter: /.*/, namespace: "fake" }, () => ({ contents: fakeFetch, loader: "js" }));
      },
    },
  ],
  // React's cache() is a no-op outside a request; keep React external.
  external: ["react"],
});

execFileSync("node", ["--test", join(CACHE, "cms-test.mjs")], { stdio: "inherit" });
