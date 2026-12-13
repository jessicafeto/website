import "server-only";
import { esc, send } from "@/lib/audit/email";
import type { Report } from "./types";

/**
 * Emails for the Website Performance Checker: the visitor's PDF, and a short
 * heads-up to noova. White, plain, one button: the same look as the site.
 */
const C = { ink: "#1a1917", body: "#3a362e", grey: "#6e6a62", rule: "#e0d9cb", sans: "Lato, Helvetica, Arial, sans-serif" };

function shell(inner: string) {
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#ffffff;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td style="padding:0 0 8px;font-family:${C.sans};font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:${C.grey};">noova · Website performance checker</td></tr>
<tr><td style="padding:8px 0 24px;font-family:${C.sans};font-size:15px;line-height:1.65;color:${C.ink};">${inner}</td></tr>
<tr><td style="padding:20px 0 0;border-top:1px solid ${C.rule};font-family:${C.sans};font-size:12px;line-height:1.6;color:${C.grey};">
You asked for this report at noovadata.com/website-checker. We send it once; this isn’t a mailing list.<br>
NOOVA Data LTD · Company number 16302319 · 167–169 Great Portland Street, 5th Floor, London, W1W 5PF<br>
<a href="https://noovadata.com/privacy" style="color:${C.grey};">Privacy Policy</a></td></tr>
</table></td></tr></table></body></html>`;
}

const button = (href: string, label: string) =>
  `<a href="${esc(href)}" style="display:inline-block;margin-top:8px;padding:14px 26px;border-radius:999px;background:${C.ink};color:#ffffff;font-family:${C.sans};font-size:12px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;text-decoration:none;white-space:nowrap;">${esc(label)}</a>`;

export function sendCheckerReport(to: string, report: Report, pdf: Buffer, key: string) {
  const score = report.overall === null ? "Partial results" : `${report.overall} out of 100`;
  const top = report.checks.filter((c) => c.status === "issue").slice(0, 3);
  const html = shell(`<p style="margin:0 0 6px;font-size:26px;font-weight:300;letter-spacing:-0.01em;">Your report for ${esc(report.host)}</p>
<p style="margin:0 0 18px;color:${C.body};">Overall: <strong>${esc(score)}</strong>. ${esc(report.summary)}</p>
${top.length ? `<p style="margin:0 0 6px;font-weight:700;">Start with:</p><ol style="margin:0 0 18px;padding-left:20px;color:${C.body};">${top.map((c) => `<li style="margin-bottom:4px;">${esc(c.title)}</li>`).join("")}</ol>` : ""}
<p style="margin:0 0 18px;color:${C.body};">The full report, with every finding and its fix, is attached as a PDF.</p>
<p style="margin:0 0 8px;color:${C.body};">Want a second pair of eyes? Bring it to a free 30-minute call with Jessica, noova’s founder.</p>
${button("https://noovadata.com/book?from=checker-email", "Book a discovery call →")}`);
  const text = `Your website performance report for ${report.host}\n\nOverall: ${score}. ${report.summary}\n\n${top.length ? `Start with:\n${top.map((c, i) => `${i + 1}. ${c.title}`).join("\n")}\n\n` : ""}The full report is attached as a PDF.\n\nBook a free 30-minute call with Jessica: https://noovadata.com/book?from=checker-email\n\nYou asked for this report at noovadata.com/website-checker. We send it once.\nNOOVA Data LTD · Company number 16302319 · 167–169 Great Portland Street, 5th Floor, London, W1W 5PF`;
  return send(`checker-report-${key}`, {
    to,
    subject: `Your website report: ${report.host}`,
    html,
    text,
    replyTo: process.env.AUDIT_REPLY_TO || undefined,
    attachments: [{ filename: `noova-website-report-${report.host.replace(/[^a-z0-9.-]/gi, "")}.pdf`, content: pdf.toString("base64") }],
  });
}

export function sendCheckerNotification(email: string, report: Report, newsletter: boolean, key: string) {
  const to = process.env.AUDIT_NOTIFY_TO;
  if (!to) return Promise.resolve({ ok: false as const, error: "AUDIT_NOTIFY_TO not set" });
  const rows: [string, string][] = [
    ["Email", email],
    ["Site checked", report.url],
    ["Overall", report.overall === null ? "Partial results" : String(report.overall)],
    ...report.categories.map((c) => [c.title, c.score === null ? "–" : String(c.score)] as [string, string]),
    ["Issues", `${report.counts.issue} (${report.checks.filter((c) => c.priority === "critical").length} critical)`],
    ["Newsletter box", newsletter ? "Ticked (double opt-in sent)" : "Not ticked"],
  ];
  const html = shell(`<p style="margin:0 0 14px;font-size:22px;font-weight:300;">New checker report request</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;font-size:14px;">${rows
    .map(([k, v]) => `<tr><td style="padding:5px 12px 5px 0;color:${C.grey};white-space:nowrap;vertical-align:top;">${esc(k)}</td><td style="padding:5px 0;">${esc(v)}</td></tr>`)
    .join("")}</table>
<p style="margin:16px 0 0;color:${C.grey};font-size:13px;">They asked for a report, not marketing. Follow up personally only if it's relevant to what they checked.</p>`);
  return send(`checker-notify-${key}`, {
    to,
    subject: `Checker lead: ${report.host} — ${report.overall ?? "partial"}`,
    html,
    text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
  });
}
