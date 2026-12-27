import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import test from "node:test"
import ts from "typescript"

// Exercise the same client-side search that runs in the archive.
function load(name) {
  const source = readFileSync(new URL("../lib/" + name + ".ts", import.meta.url), "utf8")
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  })
  const exports = {}
  new Function("exports", "require", outputText)(exports, load)
  return exports
}
const { emptyFilters, findReports, eventDate, reportLocations, testKeys, years } = load("report-finder")
const { allReports } = load("reports")
const { earlyReportIndex } = load("report-index-early")
const { recentReportIndex } = load("report-index-recent")
const results = (overrides = {}, oldest = false) => findReports({ ...emptyFilters, ...overrides }, oldest)
const ids = overrides => results(overrides).map(match => match.report.id)
const onDay = (date, test = "") => results({ from: date, to: date, test })
const archive = results()

test("one indexed entry for each canonical document, with the actual physical page count", () => {
  const indexed = [...Object.keys(earlyReportIndex), ...Object.keys(recentReportIndex)]
  assert.deepEqual(indexed.sort(), allReports.map(report => report.id).sort())
  assert.deepEqual(ids().sort(), indexed)
  assert.deepEqual(years, ["2026", "2025", "2024", "2023", "2022"])
  for (const { report } of archive) {
    const pdf = fileURLToPath(new URL("../public" + report.file, import.meta.url))
    const info = execFileSync("pdfinfo", [pdf], { encoding: "utf8" })
    assert.equal(report.pages, Number(info.match(/^Pages:\s+(\d+)/m)[1]), report.id)
    assert.ok(report.name && report.events.length)
    for (const event of report.events) {
      for (const date of [event.date, event.end, event.issued].filter(Boolean)) {
        const full = (date + "-01-01").slice(0, 10)
        assert.equal(new Date(full).toISOString().slice(0, 10), full, report.id)
        assert.ok(date >= event.date, report.id)
      }
      assert.ok(Object.keys(event.tests).length)
      for (const [key, page] of Object.entries(event.tests)) {
        assert.ok(testKeys.includes(key))
        assert.ok(Number.isInteger(page) && page > 0 && page <= report.pages, report.id + "/" + key)
      }
    }
    const locations = reportLocations(report)
    assert.equal(locations.length, new Set(locations.map(({ label }) => label)).size)
  }
})

test("every known day and test pair opens a matching page in a single row for its PDF", () => {
  const checked = new Set()
  for (const { report } of archive) {
    for (const event of report.events) {
      for (const date of [event.date, event.issued, event.end].filter(value => value?.length === 10)) {
        for (const key of Object.keys(event.tests)) {
          const id = [report.id, date, key].join("/")
          if (checked.has(id)) continue
          checked.add(id)
          const matching = onDay(date, key).filter(row => row.report.id === report.id)
          assert.equal(matching.length, 1, id)
          const [row] = matching
          assert.ok(row.event.issued === date || (row.event.date <= date && (row.event.end ?? row.event.date) >= date), id)
          assert.equal(row.page, row.event.tests[key], id)
          assert.equal(row.tests[0], key)
          assert.ok(reportLocations(report).some(location => location.event === row.event && location.page === row.page), id)
        }
      }
    }
  }
  assert.ok(checked.size >= 500)
})

test("all types have results and both sort directions use the relevant matching date", () => {
  for (const test of ["", ...testKeys]) {
    for (const oldest of [false, true]) {
      const rows = results({ test }, oldest)
      assert.ok(rows.length, test)
      const dates = rows.map(row => row.date)
      const sorted = [...dates].sort()
      assert.deepEqual(dates, oldest ? sorted : sorted.reverse())
      assert.equal(new Set(rows.map(row => row.report.file)).size, rows.length)
    }
  }
  assert.equal(archive[0].report.id, "2026-december-21-max-labs")
})

test("collection and issue dates are distinguishable, including across a year boundary", () => {
  const [oct] = onDay("2026-10-31", "flc")
  const [nov] = onDay("2026-11-03", "flc")
  assert.ok(!oct.byIssue && nov.byIssue)
  assert.equal(oct.report.id, nov.report.id)
  assert.equal(nov.page, 12)
  assert.equal(results({ month: "01", year: "2026", test: "flc" })[0].report.id, "dec-2025-myeloma")
  assert.deepEqual(results({ month: "01", year: "2026", test: "spep" }), [])
  const draws = onDay("2025-05-21", "kidney")
  assert.equal(draws.length, 2)
  assert.deepEqual(draws.map(row => row.report.name.slice(-5)).sort(), ["09:21", "09:23"])
})

test("dated tests stay separate within a bundle and do not fill gaps between lab days", () => {
  assert.equal(onDay("2026-07-14", "cbc")[0].page, 24)
  assert.equal(onDay("2026-07-14", "kidney")[0].page, 1)
  assert.equal(onDay("2026-07-06", "iron").length, 0)
  assert.equal(onDay("2026-07-08", "cbc").length, 0)
  assert.equal(onDay("2025-02-18", "mrd")[0].page, 14)
  assert.equal(onDay("2025-02-17", "marrow")[0].page, 15)
  assert.equal(onDay("2025-02-07", "mrd").length, 0)
  assert.equal(onDay("2024-09-12", "ife").length, 0)
  assert.equal(onDay("2024-09-13", "ife")[0].page, 2)
  assert.equal(results({ year: "2025", month: "11", test: "ct" })[0].page, 33)
  assert.equal(results({ year: "2026", month: "11", test: "ct" })[0].page, 34)
})

test("partial dates do not invent a study day or month", () => {
  const history = results({ year: "2024", month: "01", test: "history" })
  assert.equal(eventDate(history[0].event), "Jan 2024")
  assert.equal(onDay("2024-01-01", "history").length, 0)
  assert.equal(ids({ year: "2022", test: "ct" }).length, 3)
  assert.equal(ids({ year: "2022", month: "06", test: "ct" }).length, 0)
})

test("typed dates bind to one date, including dates during a continuous admission", () => {
  for (const search of ["2 Oct 2026", "October 02, 2026", "2026-10-02", "02/10/2026", "02.10.2026"]) {
    assert.deepEqual(ids({ search }), ["2026-october-myeloma-final"])
  }
  assert.deepEqual(ids({ search: "2 Nov 2026" }), [])
  assert.deepEqual(ids({ search: "31 June 2026" }), [])
  assert.deepEqual(ids({ search: "31/06/2026" }), [])
  assert.equal(ids({ search: "beta-2 microglobulin Oct 2026" }).length, 2)
  assert.deepEqual(ids({ search: "discharge 27 July 2026" }), [])
  assert.deepEqual(ids({ search: "discharge 15 June 2026" }), [])
  assert.equal(ids({ search: "discharge 30 June 2026" }).length, 2)
  assert.equal(results({ search: "14 July 2026 PGI CBC" })[0].page, 24)
  assert.deepEqual(ids({ search: "14 July 2026", month: "03" }), [])
})

test("keywords and aliases target the matching study or test section", () => {
  for (const [search, page] of [
    ["CBC", 4], ["haemogram", 4], ["Hb", 4], ["KFT", 6], ["creatinine", 6], ["CRP", 1],
    ["serum free light chains", 12], ["protein electrophoresis", 7], ["immunotyping", 9],
    ["serum immunofixation", 9], ["M-spike", 7], ["Medanta blood culture", 28], ["Medanta PCR", 36],
    ["Medanta procalcitonin", 24], ["Synergy echo", 8], ["Coombs", 59], ["Dengue", 14],
    ["BAL BioFire", 20], ["Pseudomonas", 12], ["HRCT 24/11/2025", 33],
    ["Urinalysis 13 Nov 2026", 16], ["Urine culture 13 Nov 2026", 15], ["urinalysis 21 Dec 2026", 2],
  ]) assert.equal(results({ search })[0]?.page, page, search)
  assert.deepEqual(ids({ search: "PET/CT" }), ids({ test: "pet" }))
  assert.ok(!ids({ search: "CT" }).includes("2022-aug-spine-mri"))
  assert.ok(!ids({ search: "IgA" }).includes("2026-june-pre-teclista"))
  assert.ok(!ids({ search: "eGFR" }).includes("2026-june-pgi-reports"))
})

test("a pending test never becomes a completed result", () => {
  for (const search of ["SPEP", "FLC", "IFE", "light chains", "Immunofixation"]) {
    assert.ok(!ids({ search }).includes("2026-november-28-myeloma-interim"))
  }
  for (const id of ["2024-july-19-myeloma-interim", "2025-aug-screening"]) {
    assert.ok(!ids({ test: "ife" }).includes(id))
  }
  assert.ok(!ids({ search: "ANC" }).includes("2026-december-21-max-labs"))
  assert.ok(ids({ search: "ANC" }).includes("2026-november-28-myeloma-interim"))
})

test("invalid ranges and unmatched searches return no stale rows and clearing restores the archive", () => {
  assert.deepEqual(results({ from: "2026-10-01", to: "2026-09-30" }), [])
  assert.deepEqual(results({ search: "nonexistent" }), [])
  assert.equal(results(emptyFilters).length, allReports.length)
})
