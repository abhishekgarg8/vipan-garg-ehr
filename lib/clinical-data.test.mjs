import assert from "node:assert/strict"
import { readFileSync, existsSync } from "node:fs"
import { execFileSync } from "node:child_process"
import test from "node:test"
import ts from "typescript"

const source = readFileSync(new URL("./clinical-data.ts", import.meta.url), "utf8")
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } })
const data = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`)
const result = (id, analyte) => data.panelResults.find(row => row.sourceId === id && row.analyte === analyte)
const sourceIds = ["may", "july", "august", "october", "october31", "november"]
const pdfText = (id, page) => execFileSync("pdftotext", ["-f", String(page), "-l", String(page), "-layout", "public" + data.clinicalSources[id].href, "-"], { encoding: "utf8" })

test("six panels retain specimen dates, report dates and Final or Interim status separately", () => {
  assert.deepEqual(data.panelDates.map(p => p.sourceId), sourceIds)
  assert.deepEqual(data.panelDates.map(p => [p.specimenDate, p.reportedDate, p.status]), [["2026-05-28", "2026-05-30", "Final"], ["2026-07-30", "2026-08-01", "Final"], ["2026-08-28", "2026-08-31", "Final"], ["2026-10-02", "2026-10-05", "Final"], ["2026-10-31", "2026-11-03", "Final"], ["2026-11-28", "2026-11-29", "Interim"]])
  for (const row of data.panelResults) {
    const panel = data.panelDates.find(panel => panel.sourceId === row.sourceId)
    assert.equal(row.date, row.specimenDate)
    assert.equal(row.date, panel.specimenDate)
    assert.equal(row.reportedDate, panel.reportedDate)
    assert.equal(row.dateBasis, "specimen")
  }
})

test("new specimen and report times match every source page without inventing a November finalization", () => {
  const october31 = data.panelDates.find(panel => panel.sourceId === "october31")
  const november = data.panelDates.find(panel => panel.sourceId === "november")
  assert.deepEqual([october31.specimenTime, october31.reportedTime], ["08:23:00", "16:05:49"])
  assert.deepEqual([november.specimenTime, november.reportedTime], ["15:47:00", null])
  assert.deepEqual(november.reportedTimesByPage, { 1: "09:57:31", 2: "09:57:31", 3: "09:57:37", 4: "09:57:40", 5: "09:57:43", 6: "09:57:49", 7: "09:57:49", 8: "09:57:49" })
  assert.equal(data.panelReportedTime(october31), "16:05:49")
  assert.equal(data.panelReportedTime(november), "09:57:31-09:57:49 (varies by page)")
  for (const [id, pages, collected, reported, status] of [["october31", 14, "31/10/2026 8:23:00AM", "3/11/2026 4:05:49PM", "Final"], ["november", 8, "28/11/2026 3:47:00PM", null, "Interim"]]) {
    for (let page = 1; page <= pages; page++) {
      const text = pdfText(id, page).replace(/\s+/g, " ")
      assert.ok(text.includes(collected), `${id} p${page} specimen`)
      assert.ok(text.includes(reported ?? `29/11/2026 ${november.reportedTimesByPage[page].slice(1)}AM`), `${id} p${page} report time`)
      assert.ok(text.includes(`Report Status : ${status}`), `${id} p${page} status`)
    }
  }
})

test("reporting limits, unreported results and uncertain values never become numbers", () => {
  for (const raw of ["< 0.56", "<21.0", "<8.0", "? 0.4", "? 0.2", "Pending", "-", "", "not calculable", "1.2 mg/L"]) assert.equal(data.exactValue(raw), null)
  for (const row of data.clinicalResults.filter(r => r.qualifier !== "exact")) assert.equal(data.chartValue(row), null)
  assert.equal(result("october", "kappa").raw, "< 0.56")
  assert.equal(result("august", "lambda").raw, "< 1.32")
  assert.match(result("august", "ratio").raw, /cannot be calculated.*lambda is < 1.32/)
  assert.match(result("october", "ratio").raw, /cannot be calculated.*Kappa is < 0.56/)
  assert.equal(result("october", "mSpike").raw, "? 0.4")
  assert.deepEqual([result("october31", "mSpike").raw, result("october31", "mSpike").qualifier, result("october31", "mSpike").value], ["? 0.2", "uncertain", null])
})

test("all six chart inputs include all six panels, with pending and below-limit gaps", () => {
  for (const [key, values] of Object.entries({ kappa: [130.32, 120.39, 1.27, null, 1.02, null], egfr: [34, 46, 52, 53, 51, 52], IgG: [748, 826, 986, 890, 983, 583], hemoglobin: [11.6, 12.7, 12.3, 12.8, 12.2, 12.3], anc: [3.51, 5.10, 1.70, 0.91, 1.45, 1.70], platelets: [110, 107, 175, 175, 119, 164] })) {
    assert.deepEqual(sourceIds.map(id => result(id, key).value), values)
    const points = data.chartSeries(key, []).filter(point => sourceIds.includes(point.result.sourceId))
    assert.deepEqual(points.map(point => point.value), values)
    assert.deepEqual(points.slice(-2).map(point => [point.date, point.sortKey]), [["31 Oct 2026", "2026-10-31"], ["28 Nov 2026", "2026-11-28"]])
  }
  assert.deepEqual(sourceIds.map(id => result(id, "IgM").raw), ["<21.0", "<21.0", "<8.0", "<21.0", "<21.0", "<21.0"])
  assert.deepEqual(sourceIds.slice(1).map(id => result(id, "IgA").raw), ["<33.0", "<15.0", "<33.0", "<33.0", "<33.0"])
  for (const id of ["october31", "november"]) for (const key of ["IgA", "IgM"]) assert.equal(data.chartValue(result(id, key)), null)
})

test("new source fixtures retain raw precision, units and page provenance", () => {
  const fixtures = {
    october31: [
      ["hemoglobin", "12.20", "g/dL", 1], ["anc", "1.45", "thou/mm3", 1], ["tlc", "2.90", "thou/mm3", 1], ["platelets", "119", "thou/mm3", 2],
      ["albumin", "4.37", "g/dL", 3], ["calcium", "9.06", "mg/dL", 3], ["ldh", "359.00", "U/L", 3], ["creatinine", "1.48", "mg/dL", 5], ["egfr", "51", "mL/min/1.73m2", 5],
      ["crp", "42.40", "mg/L", 6], ["mSpike", "? 0.2", "g/dL", 7], ["ife", "IgG, Kappa", "", 9], ["beta2", "7281", "ng/mL", 10],
      ["IgG", "983.00", "mg/dL", 10], ["IgM", "<21.0", "mg/dL", 10], ["IgA", "<33.0", "mg/dL", 11], ["kappa", "1.02", "mg/L", 12], ["lambda", "1.50", "mg/L", 12], ["ratio", "0.680", "", 12],
    ],
    november: [
      ["hemoglobin", "12.30", "g/dL", 1], ["anc", "1.70", "thou/mm3", 1], ["tlc", "3.50", "thou/mm3", 1], ["platelets", "164", "thou/mm3", 2],
      ["albumin", "4.31", "g/dL", 3], ["calcium", "8.64", "mg/dL", 3], ["ldh", "338.00", "U/L", 3], ["creatinine", "1.45", "mg/dL", 5], ["egfr", "52", "mL/min/1.73m2", 5],
      ["beta2", "5947", "ng/mL", 6], ["IgG", "583.00", "mg/dL", 6], ["IgM", "<21.0", "mg/dL", 7], ["IgA", "<33.0", "mg/dL", 7],
      ...["kappa", "lambda", "ratio", "mSpike", "ife"].map(key => [key, "Pending", "", 8]),
    ],
  }
  for (const [id, expected] of Object.entries(fixtures)) {
    assert.deepEqual(data.panelResults.filter(row => row.sourceId === id).map(row => [row.analyte, row.raw, row.unit, row.sourcePage]), expected)
    for (const [key, , , page] of expected) assert.deepEqual([result(id, key).sourcePhysicalPage, result(id, key).publishedPage], [page, page])
  }
  assert.match(pdfText("october31", 9).replace(/\s+/g, ""), /identifiesthe'M'spikeasIgG,Kappa\./)
  assert.match(pdfText("october31", 8), /Suspicious non-discrete protein band/)
})

test("latest results belong only to the November Interim panel and pending assays never carry forward", () => {
  assert.equal(data.latestPanel.sourceId, "november")
  assert.equal(data.latestPanel.status, "Interim")
  assert.equal(data.latestFinalPanel.sourceId, "october31")
  assert.equal(data.latestFinalPanel.reportedDate, "2026-11-03")
  assert.equal(data.latestResults.length, 18)
  assert.ok(data.latestResults.every(row => row.sourceId === "november" && row.specimenDate === "2026-11-28" && row.reportedDate === "2026-11-29"))
  assert.deepEqual(data.latestResults.filter(row => row.qualifier === "pending").map(row => row.analyte), ["kappa", "lambda", "ratio", "mSpike", "ife"])
  const pendingSource = pdfText("november", 8).replace(/\s+/g, " ")
  assert.match(pendingSource, /Result\/s to follow:/)
  for (const key of ["kappa", "lambda", "ratio", "mSpike", "ife"]) {
    const row = result("november", key)
    assert.deepEqual([row.raw, row.value, row.qualifier, row.sourcePage, row.reference], ["Pending", null, "pending", 8, undefined])
    assert.ok(pendingSource.includes(row.note.replace("Result/s to follow: ", "")))
    assert.equal(data.chartSeries(key, []).at(-1).value, null)
  }
})

test("PGI uses individual source pages, requisition dates and unmodified printed counts", () => {
  assert.equal(data.inpatientResults.some(row => row.analyte === "egfr"), false)
  for (const row of data.inpatientResults) {
    assert.equal(row.dateBasis, "requisition")
    assert.equal(row.specimenDate, null)
    assert.ok(row.sourcePage >= 31 && row.sourcePage <= 67)
    assert.equal(row.publishedPage, row.sourcePage - 30)
  }
  assert.deepEqual(data.inpatientResults.filter(r => r.analyte === "anc" && r.value === null).map(r => r.date), ["2026-06-27", "2026-07-11"])
  const july1 = data.inpatientResults.find(r => r.date === "2026-07-01" && r.analyte === "platelets")
  assert.deepEqual([july1.raw, july1.sourcePage, july1.publishedPage], ["26", 64, 34])
  assert.equal(data.inpatientResults.find(r => r.date === "2026-07-14" && r.analyte === "platelets").value, 75)
})

test("older platelet units convert explicitly and month-only history is retained", () => {
  const row = data.olderResults.find(r => r.sourceId === "dec2024" && r.analyte === "platelets")
  assert.equal(row.raw, "1.71")
  assert.equal(row.unit, "Lacs/mm3")
  assert.equal(data.chartValue(row), 171)
  const legacy = [{ date: "May 2025", value: 39 }]
  const series = data.chartSeries("egfr", legacy)
  assert.equal(series.find(r => r.legacy).date, "May 2025")
  assert.ok(series.some(r => r.result?.date === "2025-05-21" && r.value === 37))
  assert.deepEqual(legacy, [{ date: "May 2025", value: 39 }])
  assert.equal(data.chartSeries("kappa", []).at(-1).value, null)
})

test("every source result has a valid published source page; July keeps physical/printed distinction", () => {
  const pageCounts = new Map()
  for (const row of data.clinicalResults) {
    const file = "public" + data.clinicalSources[row.sourceId].href
    assert.ok(existsSync(file), file)
    if (!pageCounts.has(file)) pageCounts.set(file, Number(execFileSync("pdfinfo", [file], { encoding: "utf8" }).match(/^Pages:\s+(\d+)/m)[1]))
    assert.ok(row.publishedPage > 0 && row.publishedPage <= pageCounts.get(file), `${row.sourceId} p${row.publishedPage}`)
    assert.match(data.resultHref(row), /#page=\d+$/)
    if (row.sourceId === "july") assert.equal(row.sourcePhysicalPage, 1)
  }
})

test("numeric and censored clinical strings are present on the cited primary PDF page", () => {
  const pages = new Map()
  for (const row of data.clinicalResults.filter(r => ["exact", "<", "uncertain"].includes(r.qualifier))) {
    const key = `${row.sourceId}:${row.publishedPage}`
    if (!pages.has(key)) pages.set(key, execFileSync("pdftotext", ["-f", String(row.publishedPage), "-l", String(row.publishedPage), "-layout", "public" + data.clinicalSources[row.sourceId].href, "-"], { encoding: "utf8" }).replace(/\s+/g, ""))
    assert.ok(pages.get(key).includes(row.raw.replace(/\s+/g, "")), `${key}: ${row.analyte} ${row.raw}`)
  }
})

test("documented teclistamab schedule does not claim later planned administrations", () => {
  assert.deepEqual(data.teclistamabRecord.documentedDoses.map(r => r.date), ["2026-06-30", "2026-07-03", "2026-07-07", "2026-07-14"])
  assert.equal(data.teclistamabRecord.admissionDate, "2026-06-27")
  assert.equal(data.teclistamabRecord.dischargeDate, "2026-07-15")
  assert.match(data.teclistamabRecord.laterDoses, /planned.*not established/)
})

test("historical Ig gaps have explicit primary reporting-limit evidence, not threshold inference", () => {
  for (const limit of data.historicalIgLimits) {
    const text = execFileSync("pdftotext", ["-f", String(limit.page), "-l", String(limit.page), "-layout", "public" + limit.file, "-"], { encoding: "utf8" })
    const line = text.split("\n").find(line => line.includes(`Immunogloublin ${limit.analyte},`))
    assert.ok(line.includes(limit.raw), `${limit.file}: ${limit.analyte}`)
    assert.equal(data.historicalIgChartValue(limit.legacyLabel, limit.analyte, Number(limit.raw.slice(1))), null)
  }
  assert.equal(data.historicalIgChartValue("May 2025", "IgM", 28.4), 28.4)
  assert.equal(data.historicalIgChartValue("Unverified date", "IgM", 21), 21)
})
