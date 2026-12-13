import "server-only";
import path from "node:path";
import { Document, Font, Image, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { DISCLAIMER, SCORE_NOTE } from "@/content/checker";
import { CATEGORY_TITLES, type Check, type Report } from "./types";

/**
 * The Website Performance Report as an A4 PDF: every finding with its fix,
 * plus what passed, what couldn't run and what needs a person. White pages,
 * Lato, the noova monogram in the running header.
 */
const ASSETS = path.join(process.cwd(), "lib/audit/pdf-assets");

Font.register({
  family: "Lato",
  fonts: [
    { src: path.join(ASSETS, "lato-300.ttf"), fontWeight: 300 },
    { src: path.join(ASSETS, "lato-400.ttf"), fontWeight: 400 },
    { src: path.join(ASSETS, "lato-700.ttf"), fontWeight: 700 },
  ],
});
Font.registerHyphenationCallback((w) => [w]);

const c = { ink: "#1a1917", body: "#3a362e", grey: "#6e6a62", light: "#b8b2a6", rule: "#e0d9cb", charcoal: "#26231d" };
const BOOK = "https://noovadata.com/book?from=checker-pdf";

const s = StyleSheet.create({
  page: { backgroundColor: "#ffffff", color: c.ink, fontFamily: "Lato", fontSize: 9.5, lineHeight: 1.55, paddingTop: 72, paddingBottom: 64, paddingHorizontal: 56 },
  eyebrow: { fontSize: 7, letterSpacing: 1.4, textTransform: "uppercase", color: c.grey },
  h1: { fontWeight: 300, fontSize: 30, letterSpacing: -0.6, lineHeight: 1.15 },
  h2: { fontWeight: 300, fontSize: 17, letterSpacing: -0.2, lineHeight: 1.25, marginTop: 26, marginBottom: 10 },
  h3: { fontWeight: 700, fontSize: 10.5, lineHeight: 1.35 },
  muted: { color: c.grey },
  run: { position: "absolute", left: 56, right: 56, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  tag: { fontSize: 6.5, fontWeight: 700, letterSpacing: 1.1, textTransform: "uppercase", paddingVertical: 2, paddingHorizontal: 6, borderRadius: 3, alignSelf: "flex-start" },
  item: { flexDirection: "row", gap: 14, marginBottom: 14 },
});

const PRIORITY = { critical: "Critical", high: "High", medium: "Medium", low: "Low" } as const;

function Tag({ p }: { p: NonNullable<Check["priority"]> }) {
  const solid = p === "critical";
  return (
    <Text style={[s.tag, solid ? { backgroundColor: c.ink, color: "#ffffff" } : { borderWidth: 0.75, borderColor: p === "high" ? c.ink : c.light, color: p === "high" ? c.ink : c.grey }]}>
      {PRIORITY[p]}
    </Text>
  );
}

function Running({ host }: { host: string }) {
  return (
    <>
      <View fixed style={[s.run, { top: 28 }]}>
        <Image src={path.join(ASSETS, "monogram-ink.png")} style={{ width: 22, height: 16, objectFit: "contain" }} />
        <Text style={s.eyebrow}>Website performance report · {host}</Text>
      </View>
      <View fixed style={[s.run, { bottom: 28 }]}>
        <Text style={s.eyebrow}>noova · noovadata.com</Text>
        <Text style={s.eyebrow} render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
      </View>
    </>
  );
}

export function CheckerReportDocument({ report }: { report: Report }) {
  const at = new Date(report.checkedAt);
  const when = `${at.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" })} at ${at.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" })} (UK time)`;
  const issues = report.checks.filter((x) => x.status === "issue");
  const passed = report.checks.filter((x) => x.status === "pass");
  const notRun = report.checks.filter((x) => x.status === "not_run");
  const manual = report.checks.filter((x) => x.status === "manual");

  return (
    <Document title={`Website performance report: ${report.host}`} author="noova" creator="noova Website Performance Checker" language="en-GB">
      <Page size="A4" style={s.page}>
        <Running host={report.host} />
        <Text style={s.eyebrow}>Website performance report</Text>
        <Text style={[s.h1, { marginTop: 10 }]}>{report.host}</Text>
        <Text style={[s.muted, { marginTop: 6 }]}>Checked {when} · {report.url}</Text>

        <View style={{ flexDirection: "row", gap: 28, marginTop: 28, alignItems: "flex-end" }}>
          <View>
            <Text style={s.eyebrow}>Overall</Text>
            <Text style={{ fontWeight: 300, fontSize: 54, lineHeight: 1.1, marginTop: 4, marginBottom: 4 }}>{report.overall ?? "–"}</Text>
            <Text style={s.eyebrow}>{report.overall === null ? "Not scored" : "Out of 100"}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: 300, fontSize: 18, lineHeight: 1.25 }}>{report.headline}</Text>
            <Text style={{ color: c.body, marginTop: 4 }}>{report.summary}</Text>
            <Text style={[s.muted, { marginTop: 8 }]}>
              {report.counts.pass} passed · {report.counts.issue} issues · {report.counts.not_run} couldn’t run · {report.counts.manual} need a person
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", marginTop: 26, borderTopWidth: 0.75, borderTopColor: c.ink, paddingTop: 12 }}>
          {report.categories.map((cat) => (
            <View key={cat.id} style={{ flex: 1, paddingRight: 8 }}>
              <Text style={{ fontSize: 8.5 }}>{cat.title}</Text>
              <Text style={{ fontWeight: 300, fontSize: 22, lineHeight: 1.2, marginTop: 2, marginBottom: 2 }}>{cat.score ?? (cat.id === "ux" ? "Partly" : "n/a")}</Text>
              <Text style={[s.muted, { fontSize: 7.5 }]}>{cat.note}</Text>
            </View>
          ))}
        </View>
        <Text style={[s.muted, { fontSize: 7.5, marginTop: 10 }]}>{SCORE_NOTE}</Text>

        <Text style={s.h2}>Core Web Vitals</Text>
        {report.vitals.map((v) => (
          <View key={v.id} style={{ flexDirection: "row", marginBottom: 6 }} wrap={false}>
            <Text style={{ width: 120, fontWeight: 700 }}>{v.id}</Text>
            <Text style={{ flex: 1 }}>Real visitors: {v.field ? `${v.field.value} (${v.field.rating})` : "not enough data"}</Text>
            <Text style={{ flex: 1 }}>Mobile test: {v.labMobile ? `${v.labMobile.value} (${v.labMobile.rating})` : "n/a"}</Text>
            <Text style={{ flex: 1 }}>Desktop test: {v.labDesktop ? `${v.labDesktop.value} (${v.labDesktop.rating})` : "n/a"}</Text>
            <Text style={[{ width: 80 }, s.muted]}>Good: {v.goodIs}</Text>
          </View>
        ))}

        <Text style={s.h2} break={issues.length > 0}>What to fix, in order</Text>
        {issues.length === 0 && <Text>No issues found in the automated checks.</Text>}
        {issues.map((x) => (
          <View key={x.id} style={s.item} wrap={false}>
            <View style={{ width: 52 }}>{x.priority && <Tag p={x.priority} />}</View>
            <View style={{ flex: 1 }}>
              <Text style={s.h3}>{x.title}</Text>
              <Text style={[s.eyebrow, { marginTop: 2 }]}>
                {CATEGORY_TITLES[x.category]}{x.ref ? ` · ${x.ref}` : ""} · {x.source}
              </Text>
              {x.detail && <Text style={{ color: c.body, marginTop: 3 }}>{x.detail}</Text>}
              {x.recommendation && (
                <Text style={{ marginTop: 2 }}>
                  <Text style={{ fontWeight: 700 }}>Recommended: </Text>
                  {x.recommendation}
                </Text>
              )}
            </View>
          </View>
        ))}

        {notRun.length > 0 && (
          <>
            <Text style={s.h2}>Couldn’t run</Text>
            {notRun.map((x) => (
              <Text key={x.id} style={{ marginBottom: 5 }}>
                <Text style={{ fontWeight: 700 }}>{x.title}: </Text>
                <Text style={{ color: c.body }}>{x.detail}</Text>
              </Text>
            ))}
          </>
        )}

        <Text style={s.h2}>Needs a person to judge</Text>
        {manual.map((x) => (
          <Text key={x.id} style={{ marginBottom: 4 }}>–  {x.title}</Text>
        ))}

        <Text style={s.h2}>What passed</Text>
        {passed.map((x) => (
          <Text key={x.id} style={{ marginBottom: 3, color: c.body }}>
            –  {x.title}
            {x.detail ? <Text style={s.muted}> · {x.detail}</Text> : null}
          </Text>
        ))}

        <View wrap={false} style={{ marginTop: 30, backgroundColor: c.charcoal, padding: 24, borderRadius: 4 }}>
          <Text style={[s.eyebrow, { color: c.light }]}>Want to improve your website?</Text>
          <Text style={{ color: "#ffffff", fontWeight: 300, fontSize: 22, lineHeight: 1.25, marginTop: 6 }}>Let’s talk.</Text>
          <Text style={{ color: c.rule, marginTop: 6 }}>
            Bring this report to a free 30-minute call with Jessica, noova’s founder. We’ll help you decide what to tackle first, whether or not you work with us.
          </Text>
          <Link src={BOOK} style={{ color: "#ffffff", marginTop: 10, fontWeight: 700, fontSize: 8, letterSpacing: 1.2, textTransform: "uppercase" }}>
            Book a discovery call: noovadata.com/book
          </Link>
        </View>

        <Text style={[s.muted, { fontSize: 7.5, marginTop: 22 }]}>
          <Text style={{ fontWeight: 700, color: c.ink }}>About this report. </Text>
          {DISCLAIMER}
        </Text>
      </Page>
    </Document>
  );
}
