import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import React from "react"
import * as icons from "lucide-react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

// Render the actual component against the clinical records without a Next.js runtime.
function load(path) {
  const source = readFileSync(new URL(path, import.meta.url), "utf8")
  const { outputText } = ts.transpileModule(source, {
    fileName: path,
    compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  })
  const exports = {}
  new Function("exports", "React", "require", outputText)(exports, React, name => {
    if (name === "react") return React
    if (name === "lucide-react") return icons
    if (name === "@/lib/clinical-data") return load("../lib/clinical-data.ts")
    if (name === "./clinical-overview" || name === "./overview-labs") return load(`../components/${name.slice(2)}.tsx`)
    throw new Error("Unexpected import " + name)
  })
  return exports
}

const { OverviewLabs } = load("../components/overview-labs.tsx")
const html = renderToStaticMarkup(React.createElement(OverviewLabs))
const rows = [...html.matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)].map(match => match[1])
const text = html => html.replace(/<[^>]*>/g, "").replaceAll("&lt;", "<").trim()

test("overview labels the dated specimens and scopes flags to the December reference intervals", () => {
  assert.match(text(html), /21 Dec 2026 \(provisional CBC, differential pending\).*28 Nov 2026 \(interim panel\)/s)
  assert.match(text(html), /reference ranges apply to 21 Dec 2026 only/)
  assert.deepEqual([...rows[0].matchAll(/<th scope="col"[^>]*>(.*?)<\/th>/g)].map(m => m[1]), ["Test", "21 Dec", "28 Nov", "Reference"])
  assert.equal(rows.length, 11)
})

// Independently checked against the two PDF reports, including the original precision and page numbers.
const expected = [
  ["WBC ×10⁹/L", "Critical", "2.0", 4, "3.50", 1, "4.0–10.0"],
  ["ANC ×10⁹/L", "", "Not reported", 4, "1.70", 1, null],
  ["Hemoglobin g/dL", "Low", "11.5", 4, "12.30", 1, "13.0–17.0"],
  ["Platelets ×10⁹/L", "", "172", 4, "164", 2, "150–410"],
  ["CRP mg/L", "High", "54.4", 1, null, null, "< 5.0"],
  ["Creatinine mg/dL", "", "1.29", 6, "1.45", 5, "0.9–1.3"],
  ["eGFR (CKD-EPI) mL/min/1.73 m²", "", "59.57", 6, "52", 5, null],
  ["Sodium mmol/L", "Low", "133.0", 7, null, null, "136–146"],
  ["Potassium mmol/L", "", "4.71", 7, null, null, "3.5–5.1"],
  ["Calcium mg/dL", "Low", "8.77", 7, "8.64", 3, "8.8–10.6"],
]

test("overview preserves paired values, missing tests, flags, units, ranges and page links", () => {
  expected.forEach(([label, flag, latest, dec, prior, nov, reference], index) => {
    const row = rows[index + 1]
    const header = row.match(/<th scope="row"[^>]*>(.*?)<\/th>/s)[1]
    const cells = [...row.matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(match => match[1])
    assert.equal(text(header), label + (reference ? "Ref. " + reference : ""))
    assert.deepEqual(cells.map(text), [flag + latest, prior ?? "—Not in this report", reference ?? "—No reference given"], label)
    const links = [`/reports/2026-december-21-max-labs.pdf#page=${dec}`]
    if (nov) links.push(`/reports/2026-november-28-myeloma-interim-report.pdf#page=${nov}`)
    assert.deepEqual([...row.matchAll(/href="([^"]+)"/g)].map(m => m[1]), links, label)
  })
  assert.match(rows[2], /aria-label="21 Dec 2026, ANC Not reported Differential count pending/)
})

// Render the real initial route. The broader history tests exercise each detail view separately.
const { HistoryView } = load("../components/history-view.tsx")
const page = renderToStaticMarkup(React.createElement(HistoryView, null,
  React.createElement("section", { id: "timeline" }, "Full historical record")
))

test("first load shows the clinical summary with direct links to all six detail views", () => {
  const nav = page.match(/<nav[^>]*>(.*?)<\/nav>/s)[1]
  assert.deepEqual([...nav.matchAll(/href="#(\w+)"/g)].map(m => m[1]),
    ["overview", "markers", "treatment", "timeline", "charts", "concerns", "profile"])
  assert.match(nav, /href="#overview" aria-current="page"/)
  assert.match(page, /<section id="overview" data-active="true"/)
  assert.doesNotMatch(page, /Full historical record/)
  assert.match(text(page), /Critical WBC 2.0 ×10⁹\/L.*Provisional CBC.*Differential pending.*ANC unavailable/)
  assert.match(text(page), /Lenalidomide — DRESS.*Carfilzomib — TMA with CKD/)
  assert.ok(page.includes("2026-july-pgi-discharge-original.pdf#page=2"))
  assert.ok(page.includes("2026-december-21-max-labs.pdf#page=4"))
})

test("summary keeps planned doses, family reports, interim results and final measurements distinct", () => {
  const summary = text(page)
  assert.match(summary, /BAL culture grew P. aeruginosa.*Family reports 7 days of IV Tazact \+ levofloxacin/)
  assert.match(summary, /4 doses documented through 14 Jul 2026.*Later doses were planned.*Current regimen unconfirmed/)
  assert.match(summary, /28 Nov 2026InterimFree light chains, SPEP and immunotyping pending/)
  assert.match(summary, /31 Oct 2026Last final panelFLC κ 1.02 and λ 1.50 mg\/L, ratio 0.680.*M-spike \? 0.2 g\/dL \(uncertain\)/)
  assert.match(summary, /25 Apr 2026Marrow flow MRD positive at 0.0017%/)
  for (const link of [
    "2026-november-lung-infection-reports.pdf#page=26", "2026-july-pgi-discharge-original.pdf#page=3",
    "2026-july-pgi-discharge-summary.pdf#page=2", "2024-sep-renal-hospitalization.pdf#page=142",
    "2026-november-28-myeloma-interim-report.pdf#page=8", "bone-marrow-may-2026.pdf#page=2",
    ...[7, 9, 12].map(n => "2026-october-31-myeloma-final-report.pdf#page=" + n),
  ]) assert.ok(page.includes(`href="/reports/${link}"`), link)
})
