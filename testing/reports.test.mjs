import assert from "node:assert/strict"
import { readFileSync, statSync, readdirSync } from "node:fs"
import { createHash } from "node:crypto"
import { execFileSync } from "node:child_process"
import test from "node:test"
import ts from "typescript"

const source = readFileSync(new URL("../app/reports/page.tsx", import.meta.url), "utf8")
const catalog = readFileSync(new URL("../lib/reports.ts", import.meta.url), "utf8")
const page = ts.createSourceFile("reports.ts", catalog, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
const declarations = page.statements.filter(ts.isVariableStatement).flatMap((statement) => statement.declarationList.declarations)

// Inspect the actual page data without evaluating a client component or duplicating its catalog.
function readReports(name) {
  const declaration = declarations.find((item) => item.name.getText(page) === name)
  assert.ok(declaration?.initializer && ts.isArrayLiteralExpression(declaration.initializer), `${name} must be an array`)
  return declaration.initializer.elements.map((element) => {
    assert.ok(ts.isObjectLiteralExpression(element), `${name} entries must be objects`)
    return Object.fromEntries(element.properties.map((property) => {
      assert.ok(ts.isPropertyAssignment(property) && ts.isStringLiteral(property.initializer), "Report fields must be strings")
      return [property.name.getText(page), property.initializer.text]
    }))
  })
}

const reports = readReports("reports")
const allReports = [...reports, ...readReports("secondaryReports")]
const additions = [
  { id: "2026-november-lung-infection", year: "2026", date: "November", title: "Lung Infection - Investigations & Follow-up", file: "/reports/2026-november-lung-infection-reports.pdf" },
  { id: "2026-november-28-myeloma-interim", year: "2026", date: "November 28", title: "Myeloma Panel - Interim Report (29 November)", file: "/reports/2026-november-28-myeloma-interim-report.pdf" },
  { id: "2026-october-31-myeloma-final", year: "2026", date: "October 31", title: "Myeloma Panel - Final Report (3 November)", file: "/reports/2026-october-31-myeloma-final-report.pdf" },
  { id: "2026-october-myeloma-final", year: "2026", date: "October", title: "Myeloma Follow-up - Final Report (5 October)", file: "/reports/2026-october-myeloma-final-report.pdf" },
  { id: "2026-july-pgi-discharge", year: "2026", date: "July", title: "PGI Discharge Summary - Teclistamab Initiation", file: "/reports/2026-july-pgi-discharge-summary.pdf" },
]

for (const expected of additions) {
  test(`primary report: ${expected.title}`, () => {
    assert.deepEqual(reports.find((report) => report.id === expected.id), expected)
  })
}

test("new 2026 reports retain their date order above the older reports", () => {
  assert.deepEqual(reports.slice(0, 11).map((report) => report.id), [
    "2026-december-21-max-labs", "2026-november-28-myeloma-interim", "2026-november-lung-infection", "2026-october-31-myeloma-final",
    "2026-october-myeloma-final", "2026-august-myeloma-final", "2026-july-myeloma-final",
    "2026-july-pgi-discharge", "2026-june-pgi-reports", "2026-june-pre-teclista", "2026-may-myeloma-final",
  ])
})

test("all reviewed assets are catalogued and match the verified source manifest", () => {
  const assets = JSON.parse(readFileSync(new URL("./report-sources.json", import.meta.url), "utf8"))
  assert.equal(assets.length, 31)
  assert.equal(allReports.length, 63)
  for (const asset of assets) {
    assert.ok(allReports.some((report) => report.file === asset.file), `Unlisted ${asset.file}`)
    const contents = readFileSync(new URL(`../public${asset.file}`, import.meta.url))
    assert.equal(createHash("sha256").update(contents).digest("hex"), asset.sha256)
    assert.equal(contents.subarray(0, 5).toString(), "%PDF-")
  }
  assert.equal(assets.find((asset) => asset.file.includes("2026-july-myeloma")).pages, 13)
  assert.equal(assets.find((asset) => asset.file.includes("2026-june-pgi")).pages, 37)
  assert.deepEqual(assets.find((asset) => asset.file.includes("discharge-original")).transformation.sourcePages, [1, 2, 3])
})

test("the home page and report viewer share the same report count source", () => {
  const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8")
  assert.match(home, /allReports\.length/)
  assert.match(source, /aria-pressed=\{selectedReport === report\.id\}/)
})

test("native history and archive links keep the previous section separate from a fresh home visit", () => {
  const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8")
  assert.ok(home.includes('<a href="/reports"'))
  assert.match(source, /<a\s+href="\/"[^>]*>[\s\S]*?Medical History\s*<\/a>/)
})

test("primary and secondary reports have unique IDs and paths", () => {
  for (const field of ["id", "file"]) {
    assert.equal(new Set(allReports.map((report) => report[field])).size, allReports.length, `Duplicate ${field}`)
  }
})

test("every report points to an existing nonempty public PDF", () => {
  for (const report of allReports) {
    assert.match(report.file, /^\/reports\/[^/]+\.pdf$/)
    const file = statSync(new URL(`../public${report.file}`, import.meta.url))
    assert.ok(file.isFile() && file.size > 0, `Missing or empty PDF: ${report.file}`)
  }
})

test("new report PDFs remain byte-identical with correct page counts", () => {
  const assets = JSON.parse(readFileSync(new URL("./report-sources.json", import.meta.url), "utf8"))
  for (const [filename, pages] of [["2026-october-31-myeloma-final-report.pdf", 14], ["2026-november-28-myeloma-interim-report.pdf", 8], ["2026-november-lung-infection-reports.pdf", 34]]) {
    const asset = assets.find((item) => item.file === `/reports/${filename}`)
    assert.equal(asset.pages, pages)
    assert.equal(asset.sha256, asset.sourceSha256)
    assert.equal(asset.transformation, "byte-identical copy")
  }
})

test("the archive footer is updated to December 2026", () => {
  assert.ok(source.includes("Last Updated: December 2026"))
})

test("only the 78 reviewed clinical pages were added, with no overlapping selections", () => {
  const assets = JSON.parse(readFileSync(new URL("./report-sources.json", import.meta.url), "utf8"))
    .filter(asset => asset.source.startsWith("iPhone Downloads/"))
  assert.equal(assets.length, 12)
  assert.equal(new Set(assets.map(asset => asset.sourceSha256)).size, 11)
  assert.equal(assets.reduce((count, asset) => count + asset.pages, 0), 78)
  const extractions = {
    "/reports/2024-september-03-cbc.pdf": [1, 2],
    "/reports/2024-september-07-synergy-orders.pdf": [5],
    "/reports/2026-july-pgi-treatment-plans.pdf": [18, 1],
  }
  const used = new Set()
  for (const asset of assets) {
    assert.doesNotMatch(asset.source, /Care paperwork and bills/)
    assert.equal(asset.file, allReports.find(report => report.id === asset.file.slice(9, -4))?.file)
    const file = new URL(`../public${asset.file}`, import.meta.url)
    const info = execFileSync("pdfinfo", [file.pathname], { encoding: "utf8" })
    assert.equal(Number(info.match(/^Pages:\s+(\d+)/m)[1]), asset.pages)
    if (extractions[asset.file]) {
      assert.deepEqual(asset.transformation.sourcePages, extractions[asset.file])
      assert.equal(asset.pages, extractions[asset.file].length)
    } else {
      assert.equal(asset.transformation, "byte-identical copy")
      assert.equal(asset.sourceSha256, asset.sha256)
    }
    for (const page of extractions[asset.file] ?? Array.from({ length: asset.pages }, (_, i) => i + 1)) {
      const key = asset.sourceSha256 + "/" + page
      assert.ok(!used.has(key), asset.file)
      used.add(key)
    }
  }
})

test("the archive lists each PDF once while preserving three old links for equivalent reports", () => {
  const dir = new URL("../public/reports/", import.meta.url)
  const files = allReports.map(report => report.file.split("/").at(-1))
  const hashes = files.map(name => createHash("sha256").update(readFileSync(new URL(name, dir))).digest("hex"))
  assert.equal(new Set(hashes).size, files.length)
  const unlisted = readdirSync(dir).filter(name => name.endsWith(".pdf") && !files.includes(name))
  assert.deepEqual(unlisted.sort(), ["2025-august-myeloma-panel.pdf", "2025-feb-10-lab-report.pdf", "april-2026-blood-reports.pdf"])
  for (const [oldFile, canonical] of [
    ["2025-august-myeloma-panel.pdf", "2025-aug-myeloma-screening-panel.pdf"],
    ["april-2026-blood-reports.pdf", "2026-apr-latest-myeloma-followup.pdf"],
  ]) assert.ok(readFileSync(new URL(oldFile, dir)).equals(readFileSync(new URL(canonical, dir))))
  const text = name => execFileSync("pdftotext", ["-layout", new URL(name, dir).pathname, "-"], { encoding: "utf8" }).replace(/\s/g, "")
  const standalone = text("2025-feb-10-lab-report.pdf")
  assert.ok(standalone.length > 10000)
  assert.ok(text("2025-feb-myeloma-panel-mrd.pdf").startsWith(standalone))
})
