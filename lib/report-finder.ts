import { allReports } from "./reports"
import { testLabels, type ReportEvent, type ReportMetadata, type TestKey } from "./report-index"
import { earlyReportIndex } from "./report-index-early"
import { recentReportIndex } from "./report-index-recent"

export type ReportFilters = {
  search: string
  test: TestKey | ""
  year: string
  month: string
  from: string
  to: string
}

export const emptyFilters: ReportFilters = { search: "", test: "", year: "", month: "", from: "", to: "" }
export const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
export const testKeys = Object.keys(testLabels) as TestKey[]

const index: Record<string, ReportMetadata> = { ...earlyReportIndex, ...recentReportIndex }
const catalog = allReports.map(({ id, file }) => ({ id, file, ...index[id] }))
export const years = Array.from(new Set(catalog.flatMap(report => report.events.flatMap(
  event => [event.date, event.end, event.issued].map(date => date?.slice(0, 4) ?? "")
)))).filter(Boolean).sort().reverse()

export function formatDate(date: string) {
  const [year, month, day] = date.split("-")
  if (!month) return year
  return (day ? Number(day) + " " : "") + months[Number(month) - 1].slice(0, 3) + " " + year
}

export function eventDate({ date, end }: ReportEvent) {
  if (!end) return formatDate(date)
  const start = formatDate(date)
  if (date.slice(0, 7) === end.slice(0, 7)) return start.split(" ")[0] + "–" + formatDate(end)
  return (date.slice(0, 4) === end.slice(0, 4) ? start.slice(0, -5) : start) + " – " + formatDate(end)
}

function words(text: string) {
  return text.toLowerCase()
    .replace(/\bpet[ /-]?ct\b/g, "petct")
    .replace(/\bx[ -]?ray\b/g, "xray")
    .replace(/\bm[ -]?spike\b/g, "mspike")
    .replace(/\b(?:beta|β)[ -]?2\b/g, "b2m")
    .replace(/\b(?:serum protein(?: electrophoresis)?|protein electrophoresis)\b/g, "spep")
    .replace(/\bserum /g, "")
    .replace(/\babsolute neutrophil count\b/g, "anc")
    .replace(/\bcultures\b/g, "culture")
    .replace(/\bc[ -]reactive protein\b/g, "crp")
    .replace(/\b(?:complete )?blood counts?\b/g, "cbc")
    .replace(/\b(\d{2}):(\d{2})\b/g, "$1h$2")
    .match(/[a-z0-9]+/g) ?? []
}

// Separate dates from search terms so a day like "2" cannot match beta-2
// microglobulin or be combined with another date in the same file.
function parseSearch(search: string) {
  const tokens = words(search
    .replace(/\b(\d{4})[-/](\d{1,2})(?:[-/](\d{1,2}))?\b/g,
      (_, y, m, d) => [d ?? "", months[Number(m) - 1] ?? "invalid", y].join(" "))
    .replace(/\b(\d{1,2})[./-](\d{1,2})[./-](\d{4})\b/g,
      (_, d, m, y) => [d, months[Number(m) - 1] ?? "invalid", y].join(" ")))
  const year = tokens.find(word => /^20\d\d$/.test(word))
  const name = tokens.find(word => word.length >= 3 && months.some(m => m.toLowerCase().startsWith(word)))
  const month = name && String(months.findIndex(m => m.toLowerCase().startsWith(name)) + 1).padStart(2, "0")
  const day = month ? tokens.find(word => /^\d{1,2}$/.test(word)) : undefined
  return { year, month, day: day?.padStart(2, "0"), terms: tokens.filter(word => word !== year && word !== name && word !== day) }
}

function lastDay(date: string) {
  if (date.length === 10) return date
  if (date.length === 4) return date + "-12-31"
  const [year, month] = date.split("-").map(Number)
  return new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10)
}

function dateMatcher(filters: ReportFilters, query: ReturnType<typeof parseSearch>) {
  const periods = years.flatMap(year => {
    if ((filters.year && year !== filters.year) || (query.year && year !== query.year)) return []
    if (filters.month && query.month && filters.month !== query.month) return []
    const period = [year, filters.month || query.month, query.day].filter(Boolean).join("-")
    if (query.day && (query.day === "00" || period > lastDay(period.slice(0, 7)))) return []
    const first = period.length === 4 ? period + "-01-01" : period.length === 7 ? period + "-01" : period
    const start = filters.from > first ? filters.from : first
    const end = filters.to && filters.to < lastDay(period) ? filters.to : lastDay(period)
    return start <= end ? [{ start, end }] : []
  })
  // Only match month/year precision when the entire period is covered.
  return (date: string, through = date) => periods.some(({ start, end }) => {
    if (date.length < 10) return (date + "-01-01").slice(0, 10) >= start && lastDay(date) <= end
    return through >= start && date <= end
  })
}

const synonyms: Partial<Record<TestKey, string>> = {
  cbc: "blood complete count counts haemogram hemogram haemoglobin hemoglobin hb hgb platelets wbc",
  kidney: "renal rft", urine: "urinary", liver: "hepatic",
  spep: "electrophoresis spe paraprotein", ife: "immunotyping",
  flc: "free light chains sflc kappa lambda", ig: "ig",
  mrd: "minimal measurable residual disease", renalBiopsy: "renal", pet: "pet",
  ultrasound: "usg sonography",
}

// These words may guide a page jump only if the entry explicitly lists the
// analyte. For example, a creatinine result does not imply a reported eGFR.
const termTests: Record<string, TestKey> = {
  anc: "cbc", culture: "micro", urinalysis: "urine",
  creatinine: "kidney", egfr: "kidney", sodium: "kidney", potassium: "kidney", electrolytes: "kidney",
  igg: "ig", iga: "ig", igm: "ig", echo: "cardiac", troponin: "cardiac", tsh: "other",
  bilirubin: "liver", alt: "liver", ast: "liver", hba1c: "other", hiv: "viral", hcv: "viral",
}

const vocabulary = testKeys.map(key => ({
  key, tokens: words(testLabels[key] + " " + (synonyms[key] ?? "")).filter(token => !(token in termTests)),
}))
const hasWord = (tokens: string[], word: string) =>
  tokens.some(token => word === token || (word.length >= 3 && token.startsWith(word)))

export function eventTests(event: ReportEvent) {
  return Object.keys(event.tests) as TestKey[]
}

const searchable = catalog.map(report => ({
  report,
  title: words([report.name, report.status].join(" ")),
  provider: words(report.provider ?? ""),
  entries: report.events.map(event => ({
    event, keys: eventTests(event), terms: words([event.label, event.terms].join(" ")),
  })),
}))

export function findReports(filters: ReportFilters, oldestFirst = false) {
  const query = parseSearch(filters.search)
  const matchesDate = dateMatcher(filters, query)
  const keywords = query.terms.map(word => ({
    word, tests: vocabulary.filter(entry => hasWord(entry.tokens, word)).map(entry => entry.key),
  }))
  const byDate = (a: { date: string }, b: { date: string }) =>
    oldestFirst ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)

  return searchable.flatMap(({ report, title, provider, entries }) => {
    // Prefer the specific test or study over a mention in the bundle title.
    // A facility called "MRI and CT Centre" must not create a CT result.
    const local = keywords.filter(({ word, tests }) => {
      if (entries.some(entry => hasWord(entry.terms, word) || tests.some(key => entry.keys.includes(key)))) return true
      return !hasWord(title, word) && (tests.length > 0 || !hasWord(provider, word))
    })
    const matches = entries.flatMap(({ event, keys, terms }) => {
      if (filters.test && !event.tests[filters.test]) return []
      const byIssue = !matchesDate(event.date, event.end)
      if (byIssue && !(event.issued && matchesDate(event.issued))) return []
      const hits = new Set<TestKey>()
      for (const { word, tests } of local) {
        const key = tests.find(test => keys.includes(test))
        if (key) hits.add(key)
        else if (!hasWord(terms, word)) return []
        else if (keys.includes(termTests[word])) hits.add(termTests[word])
      }
      const target = filters.test || [...hits].find(key => key !== "myeloma") || [...hits][0]
      const page = target ? event.tests[target]! : Math.min(...Object.values(event.tests))
      const date = byIssue ? event.issued! : oldestFirst ? event.date : event.end ?? event.date
      return [{ event, date, byIssue, target, page }]
    }).sort(byDate)
    if (!matches.length) return []
    const first = matches[0]
    const tests = new Set<TestKey>()
    if (first.target) tests.add(first.target)
    for (const match of matches) eventTests(match.event).forEach(key => tests.add(key))
    const targeted = first.target || local.length || matches.length !== report.events.length
    return [{
      report, ...first, page: targeted ? first.page : 1, tests: [...tests],
      dateCount: new Set(matches.map(match => eventDate(match.event))).size,
    }]
  }).sort(byDate)
}

export type ReportMatch = ReturnType<typeof findReports>[number]

// A single study can have multiple test categories at the same location.
export function reportLocations(report: ReportMatch["report"]) {
  const locations = new Map<string, { event: ReportEvent, key: TestKey, page: number, label: string }>()
  for (const event of report.events) {
    for (const key of eventTests(event)) {
      const page = event.tests[key]!
      const label = "p. " + page + " · " + eventDate(event) + " · " + (event.label ?? testLabels[key])
      locations.set(label, { event, key, page, label })
    }
  }
  return [...locations.values()].sort((a, b) => b.event.date.localeCompare(a.event.date) || a.page - b.page)
}
