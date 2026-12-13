import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

/**
 * Link-preview images (1200×630), drawn at build time from the approved
 * designs: /api/og/default (site-wide fallback), /api/og/checker, /api/og/book.
 * White ground, Lato, the monogram; nothing rendered on request.
 */
export const dynamic = "force-static";

const PAGES = {
  default: { eyebrow: "Brand · Digital · Data", title: "Creative direction, measured.", url: "noovadata.com", cta: "" },
  checker: { eyebrow: "Free website performance checker", title: "How well is your website really working?", url: "noovadata.com/website-checker", cta: "Analyse my website →" },
  book: { eyebrow: "Discovery call with our founder", title: "Let’s talk about your next project.", url: "noovadata.com/book", cta: "Book a call →" },
} as const;

export function generateStaticParams() {
  return Object.keys(PAGES).map((page) => ({ page }));
}

const ASSETS = path.join(process.cwd(), "lib/audit/pdf-assets");

export async function GET(_req: Request, { params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const p = PAGES[page as keyof typeof PAGES];
  if (!p) return new Response("Not found", { status: 404 });
  const [light, bold, mono] = await Promise.all([
    readFile(path.join(ASSETS, "lato-300.ttf")),
    readFile(path.join(ASSETS, "lato-700.ttf")),
    readFile(path.join(ASSETS, "monogram-ink.png")),
  ]);
  const monogram = `data:image/png;base64,${mono.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, padding: "72px 80px", background: "#ffffff", color: "#1a1917", display: "flex", flexDirection: "column", fontFamily: "Lato" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={monogram} alt="" width={56} height={40} style={{ objectFit: "contain" }} />
          <div style={{ display: "flex", flexDirection: "column", fontSize: 13, letterSpacing: "0.22em", lineHeight: 1.4, fontWeight: 700 }}>
            <span>noova</span>
            <span>CREATIVE &amp; DATA STUDIO</span>
          </div>
        </div>
        <div style={{ marginTop: "auto", fontSize: 16, letterSpacing: "0.24em", color: "#6e6a62", textTransform: "uppercase", fontWeight: 700 }}>{p.eyebrow}</div>
        <div style={{ marginTop: 20, maxWidth: 940, fontWeight: 300, fontSize: 76, lineHeight: 1.04, letterSpacing: "-0.03em" }}>{p.title}</div>
        <div style={{ marginTop: 40, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 18, color: "#6e6a62" }}>
          <span>{p.url}</span>
          {p.cta ? (
            <span style={{ height: 52, padding: "0 28px", borderRadius: 999, background: "#1a1917", color: "#ffffff", fontSize: 13, fontWeight: 700, letterSpacing: "0.18em", display: "flex", alignItems: "center", textTransform: "uppercase" }}>
              {p.cta}
            </span>
          ) : null}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Lato", data: light, weight: 300, style: "normal" },
        { name: "Lato", data: bold, weight: 700, style: "normal" },
      ],
    }
  );
}
