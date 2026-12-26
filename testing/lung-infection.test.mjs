import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import test from "node:test"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

const read = path => readFileSync(new URL(path, import.meta.url), "utf8")
async function moduleFrom(path) {
  const code = ts.transpileModule(read(path), { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText
  return import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`)
}
const clinical = await moduleFrom("../lib/clinical-data.ts")
const { reports, allReports } = await moduleFrom("../lib/reports.ts")
const href = "/reports/2026-november-lung-infection-reports.pdf"
const file = new URL(`../public${href}`, import.meta.url)
const sourceHash = "3e0fcf67ea4c60ee6cce8d4227bea40bea6b9e0dae3cb45b409a313cbef65d0b"

// Render the real home component with inert chart/UI wrappers, as in clinical.test.mjs.
const ast = ts.createSourceFile("page.tsx", read("../app/page.tsx"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
const body = ast.statements.filter(statement => !ts.isImportDeclaration(statement)).map(statement => statement.getText(ast)).join("\n")
const code = ts.transpileModule(body, { compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
const wrappers = Object.fromEntries(["Card", "CardContent", "CardHeader", "CardTitle", "Badge"].map(name => [name, ({ children }) => React.createElement("div", null, children)]))
const charts = Object.fromEntries(["LineChart", "Line", "XAxis", "YAxis", "CartesianGrid", "Tooltip", "Legend", "ResponsiveContainer", "ReferenceLine", "FileText", "Activity", "Printer"].map(name => [name, () => null]))
// Render every detail section for the source and chronology checks, regardless of the active URL.
const bindings = { React, HistoryView: ({ children }) => children, ...clinical, ...wrappers, ...charts, allReports, Link: ({ children, href }) => React.createElement("a", { href }, children) }
const exports = {}
new Function("exports", ...Object.keys(bindings), code)(exports, ...Object.values(bindings))
function* elements(node) {
  if (Array.isArray(node)) { for (const child of node) yield* elements(child) }
  else if (React.isValidElement(node)) { yield node; yield* elements(node.props.children) }
}
const home = exports.default()
const nodes = [...elements(home)]
const events = nodes.filter(node => node.type.name === "TimelineEvent")
const infectionEvents = events.filter(node => /lung infection/i.test(node.props.title))
const text = node => [...elements(node)].flatMap(item => React.Children.toArray(item.props.children).filter(child => typeof child === "string" || typeof child === "number")).join(" ")
const treatmentRows = nodes.filter(node => node.type === "tr" && /Tazact/i.test(text(node)))
const concerns = nodes.filter(node => node.type === "dd" && /Tazact/i.test(text(node)))

test("lung infection appears once immediately after the November interim panel", () => {
  const interimIndex = reports.findIndex(report => report.id === "2026-november-28-myeloma-interim")
  assert.ok(interimIndex >= 0)
  assert.deepEqual(reports[interimIndex + 1], { id: "2026-november-lung-infection", year: "2026", date: "November", title: "Lung Infection - Investigations & Follow-up", file: href })
  assert.equal(allReports.filter(report => report.file === href).length, 1)
  assert.equal(clinical.clinicalSources.lungInfection.href, href)
  assert.ok(renderToStaticMarkup(home).includes(`>${allReports.length} files<`))
})

test("all 34 independently reviewed source pages are preserved byte-for-byte", () => {
  assert.equal(createHash("sha256").update(readFileSync(file)).digest("hex"), sourceHash)
  assert.match(execFileSync("pdfinfo", [file.pathname], { encoding: "utf8" }), /^Pages:\s+34$/m)
  const asset = JSON.parse(read("./report-sources.json")).find(asset => asset.file === href)
  assert.ok(asset)
  assert.deepEqual([asset.pages, asset.sha256, asset.sourceSha256, asset.transformation], [34, sourceHash, sourceHash, "byte-identical copy"])
  // Visual review: p33 is HRCT 24/11/2025, not recovery imaging; p34 is HRCT 09/11/2026.
  // Text pages use physical PDF numbering, not their separately printed page numbers.
  const page = number => execFileSync("pdftotext", ["-f", String(number), "-l", String(number), "-layout", file.pathname, "-"], { encoding: "utf8" })
  assert.match(page(26), /Sample Collection Date\s+: 12\/11\/2026[\s\S]*Reporting Date\s+: 14\/11\/2026/)
  assert.match(page(26), /BAL fluid shows[\s\S]*?growth of Pseudomonas\s+aeruginosa/)
  assert.match(page(1), /Sample Collection Date\s+: 24\/11\/2026[\s\S]*Reporting Date\s+: 26\/11\/2026/)
  assert.match(page(1), /Normal flora of No\s+significance/)
})

test("November history, treatment and concerns consistently attribute the seven-day IV course to family", () => {
  assert.deepEqual([infectionEvents.length, treatmentRows.length, concerns.length], [1, 1, 1])
  assert.equal(infectionEvents[0].props.date, "November 2026")
  for (const node of [...infectionEvents, ...treatmentRows, ...concerns]) {
    const content = text(node)
    assert.match(content, /family/i)
    assert.match(content, /IV Tazact \+ levofloxacin/)
    assert.match(content, /7[- ]days?\b/)
    assert.ok([...elements(node)].some(item => item.type === "a" && item.props.href === href), "History must link to the archived source")
    assert.doesNotMatch(content, /\b(?:2026-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]2026|\d{1,2} Nov(?:ember)? 2026|Nov(?:ember)? \d{1,2},? 2026)\b/, "No exact episode or treatment dates were supplied")
    assert.doesNotMatch(content, /\b\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml)\b/i, "No antibiotic doses were supplied")
    assert.doesNotMatch(content, /\b(?:cured|resolved|eradicated|recovered|infection-free)\b/i)
    assert.doesNotMatch(content, /\b(?:should|recommended?|continue|stop)\b/i, "History must not introduce treatment advice")
  }
  assert.match(text(infectionEvents[0]), /historical course, not confirmed ongoing/i)
  assert.match(text(treatmentRows[0]), /not confirmed ongoing/i)
  assert.match(text(concerns[0]), /Exact treatment dates, doses, clinical resolution and current antibiotic use are not established/i)
  assert.match(text(concerns[0]), /no treatment effect is inferred/i)
  assert.doesNotMatch(renderToStaticMarkup(infectionEvents[0]), /\bundefined\b/, "Timeline marker must use a supported color")
})

test("the infection history does not replace the November interim or add chart measurements", () => {
  const { latestPanel, latestFinalPanel, latestResults, panelDates, clinicalResults } = clinical
  assert.deepEqual([latestPanel.sourceId, latestPanel.specimenDate, latestPanel.reportedDate, latestPanel.status], ["november", "2026-11-28", "2026-11-29", "Interim"])
  assert.equal(latestFinalPanel.sourceId, "october31")
  assert.deepEqual(panelDates.map(panel => panel.sourceId), ["july2024", "mayPanel2025", "may", "july", "august", "october", "october31", "november"])
  assert.ok(latestResults.every(result => result.sourceId === "november" && result.date === "2026-11-28"))
  for (const analyte of ["kappa", "lambda", "ratio", "mSpike", "ife"]) {
    const result = latestResults.find(result => result.analyte === analyte)
    assert.deepEqual([result.qualifier, result.value, result.publishedPage], ["pending", null, 8])
  }
  assert.equal(clinicalResults.some(result => result.sourceId === "lungInfection"), false)
  assert.equal(events.at(-2).props.title, "Interim Myeloma Follow-up Panel")
  assert.equal(events.at(-2).props.date, "28 Nov 2026 (interim 29 Nov 2026)")
  assert.equal(events.at(-3), infectionEvents[0])
  assert.equal(events.at(-1).props.date, "21 Dec 2026")
})
