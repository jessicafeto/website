import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { SHOW_ALBANIAN } from "./i18n/languages";

const nextConfig: NextConfig = {
  images: {
    // Modern formats for the optimised image pipeline. AVIF first, WebP fallback.
    formats: ["image/avif", "image/webp"],
    // Images uploaded to the CMS are served from Sanity's image CDN.
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/**" }],
  },
  // Calm is fast. Keep the runtime lean.
  reactStrictMode: true,
  // The audit's PDF renderer runs as a plain Node package, and reads its fonts
  // and monograms from disk, so ship those files with the report function.
  serverExternalPackages: ["@react-pdf/renderer"],
  outputFileTracingIncludes: {
    // pdfkit loads its built-in font metrics with a dynamic require that
    // file tracing can't see.
    "/api/audit/report": [
      "./lib/audit/pdf-assets/**",
      "./node_modules/pdfkit/js/standard-fonts/**",
    ],
    "/api/checker/email": [
      "./lib/audit/pdf-assets/**",
      "./node_modules/pdfkit/js/standard-fonts/**",
    ],
  },
  // Basic security headers on every response (Vercel already sends HSTS).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  // The older Brand Coherence Audit was replaced by the Brand & Growth Audit.
  async redirects() {
    return [
      // The content dashboard (Sanity Studio) is hosted by Sanity.
      {
        source: "/admin/:path*",
        destination: `${process.env.NEXT_PUBLIC_SANITY_STUDIO_URL || "https://noova-studio.sanity.studio"}/:path*`,
        permanent: false,
      },
      // Services noova no longer offers (RETIRED_SERVICES in lib/cms).
      { source: "/websites", destination: "/services", permanent: true },
      { source: "/automation", destination: "/services", permanent: true },
      { source: "/sq/websites", destination: "/sq/services", permanent: true },
      { source: "/sq/automation", destination: "/sq/services", permanent: true },
      // The founder's story is archived for now (app/[locale]/_archived-story).
      { source: "/story", destination: "/team", permanent: false },
      { source: "/sq/story", destination: "/sq/team", permanent: false },
      // "Portfolio" is the label; the page itself stays at /work.
      { source: "/portfolio", destination: "/work", permanent: true },
      { source: "/sq/portfolio", destination: "/sq/work", permanent: true },
      { source: "/audit", destination: "/brand-growth-audit", permanent: true },
      { source: "/sq/audit", destination: "/brand-growth-audit", permanent: true },
      // The audit is English-only for now (see middleware.ts).
      { source: "/sq/brand-growth-audit/:path*", destination: "/brand-growth-audit/:path*", permanent: false },
      { source: "/en/brand-growth-audit/:path*", destination: "/brand-growth-audit/:path*", permanent: false },
      // While the Albanian version is hidden (i18n/languages.ts), send /sq URLs
      // to the English page. Temporary, so search engines don't forget them.
      ...(SHOW_ALBANIAN
        ? []
        : [
            { source: "/sq", destination: "/", permanent: false },
            { source: "/sq/:path*", destination: "/:path*", permanent: false },
          ]),
    ];
  },
};

// Wires next-intl into the build and points it at the request config.
const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

export default withNextIntl(nextConfig);
