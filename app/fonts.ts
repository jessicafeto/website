import localFont from "next/font/local";

/**
 * Self-hosted type — no runtime request, deterministic builds, fast LCP.
 * One family: Lato (Light/Regular/Bold, static, Latin subset) for headings
 * and text alike. Playfair Display was removed on 2 Dec 2026. Lato has no
 * italic files here, so the site uses no italics (see globals.css).
 */
export const lato = localFont({
  src: [
    { path: "./fonts/lato-300.woff2", weight: "300", style: "normal" },
    { path: "./fonts/lato-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/lato-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-lato",
  display: "swap",
  fallback: ["system-ui", "-apple-system", "Helvetica Neue", "sans-serif"],
});
