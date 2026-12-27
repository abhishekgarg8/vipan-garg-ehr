"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowUp, ArrowUpDown, CalendarDays, ChevronRight, ExternalLink, FileText, Search, UserRound, X } from "lucide-react"
import { allReports } from "@/lib/reports"
import { testLabels, type TestKey } from "@/lib/report-index"
import {
  emptyFilters, eventDate, findReports, formatDate, months, reportLocations, years,
  type ReportFilters, type ReportMatch,
} from "@/lib/report-finder"
import "./reports.css"

const categories: Record<string, TestKey[]> = {
  "Blood & urine": ["cbc", "kidney", "urine", "crp", "liver", "iron", "coagulation"],
  "Myeloma & pathology": ["myeloma", "spep", "ife", "flc", "ig", "marrow", "mrd", "fish", "renalBiopsy"],
  "Imaging & cardiac": ["pet", "ct", "mri", "xray", "ultrasound", "cardiac"],
  "Infection & respiratory": ["micro", "viral", "pulmonary"],
  "Clinical records": ["discharge", "treatment", "history", "other"],
}

const shortNames: Partial<Record<TestKey, string>> = {
  cbc: "CBC", kidney: "KFT", liver: "LFT", urine: "Urine", ig: "Ig",
  spep: "SPEP", ife: "IFE", flc: "FLC", fish: "FISH", coagulation: "Coagulation",
  micro: "Microbiology", history: "Consultation / history", discharge: "Discharge",
  treatment: "Treatment", pulmonary: "Pulmonary",
}

function ReportRow({ match, selectedReport, open }: {
  match: ReportMatch
  selectedReport: string | null
  open: (id: string) => void
}) {
  const { report, event, dateCount, tests, target, page, byIssue } = match
  const issued = event.issued && "Issued " + formatDate(event.issued)
  const tags = tests.filter(key => key !== "myeloma" || key === target || tests.length === 1)
  const limit = tags.every(key => (shortNames[key] ?? testLabels[key]).length <= 5) ? 7 : 4
  return (
    <li>
      <button className="report-grid report-row"
        aria-pressed={selectedReport === report.id}
        aria-haspopup="dialog"
        data-report-id={report.id}
        onClick={() => open(report.id)}
      >
        <span className="report-date">
          <strong>{byIssue ? issued : eventDate(event)}</strong>
          {issued && <small>{byIssue ? "Test " + eventDate(event) : issued}</small>}
          {dateCount > 1 && <small>+{dateCount - 1} more {dateCount === 2 ? "date" : "dates"}</small>}
        </span>
        <span className="report-title">
          <strong>{report.name}</strong>
          <span className="report-source">
            {report.provider}
            {report.status && <span className="report-status" data-final={report.status === "Final"}>{report.status}</span>}
          </span>
        </span>
        <span className="report-tests">
          {tags.slice(0, limit).map(key => (
            <span key={key} title={testLabels[key]} data-match={target === key}>{shortNames[key] ?? testLabels[key]}</span>
          ))}
          {tags.length > limit && <span title={tags.slice(limit).map(key => testLabels[key]).join(", ")}>+{tags.length - limit}</span>}
        </span>
        <span className="report-file">
          <FileText size={16} aria-hidden="true" />
          {target || page !== 1 ? "p. " + page + " / " + report.pages : report.pages + (report.pages === 1 ? " page" : " pages")}
          <ChevronRight size={18} aria-hidden="true" />
        </span>
      </button>
    </li>
  )
}

function ReportViewer({ match }: { match: ReportMatch }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { report } = match
  const locations = reportLocations(report)
  const [position, setPosition] = useState(() => locations.findIndex(location =>
    location.event === match.event && location.page === match.page &&
    (match.target ? location.key === match.target || !!match.event.label : match.page > 1)
  ))
  const current = locations[position]?.event ?? match.event
  const page = locations[position]?.page ?? 1
  // A full-size lab sheet can otherwise open with the result columns off screen.
  const narrow = window.matchMedia("(max-width: 840px)").matches
  const url = report.file + "#page=" + page + (narrow ? "&view=FitH" : "")

  useLayoutEffect(() => {
    const viewer = dialog.current!
    const row = document.activeElement
    viewer.showModal()
    return () => {
      viewer.close()
      if (row instanceof HTMLElement) row.focus({ preventScroll: true })
    }
  }, [])

  return (
    <dialog className="report-viewer" ref={dialog} aria-labelledby="pdf-name"
      onCancel={event => { event.preventDefault(); window.history.back() }}>
      <div className="viewer-toolbar">
        <button onClick={() => window.history.back()}><ArrowLeft size={17} aria-hidden="true" />Back to results</button>
        <a href={url} target="_blank" rel="noopener noreferrer">Open PDF <ExternalLink size={15} aria-hidden="true" /></a>
      </div>
      <div className="viewer-context">
        <div>
          <h2 id="pdf-name">{report.name}</h2>
          <p><strong>{eventDate(current)}</strong>{current.issued && " · Issued " + formatDate(current.issued)}
            {position === -1 && match.dateCount > 1 && " · Multiple dates"}
          </p>
          <p>{[report.provider, report.status, report.pending].filter(Boolean).join(" · ")}</p>
        </div>
        <label>Jump to
          <select value={position} onChange={event => setPosition(Number(event.target.value))}>
            <option value={-1}>Start of PDF · {report.pages} {report.pages === 1 ? "page" : "pages"}</option>
            {locations.map((location, i) => (
              <option key={location.label} value={i}>{location.label}</option>
            ))}
          </select>
        </label>
      </div>
      <iframe key={url} title={report.name + " PDF"} src={url} />
    </dialog>
  )
}

export default function ReportsPage() {
  const [filters, setFilters] = useState<ReportFilters>(emptyFilters)
  const [range, setRange] = useState(false)
  const [oldest, setOldest] = useState(false)
  const [selectedReport, setSelectedReport] = useState<string | null>(null)
  const search = useRef<HTMLInputElement>(null)
  const results = findReports(filters, oldest)
  const preview = results.find(match => match.report.id === selectedReport)
  const filtered = Object.values(filters).some(Boolean)
  const invalidRange = filters.from && filters.to && filters.from > filters.to
  function update(changes: Partial<ReportFilters>) {
    setFilters(current => ({ ...current, ...changes }))
    if (window.scrollY > 100) window.scrollTo(0, 0)
  }

  function clear() {
    update(emptyFilters)
    setRange(false)
    search.current?.focus()
  }

  // Keep the query and the selected file out of the URL. Back dismisses the
  // PDF and restores the original row's focus without reloading the archive.
  function open(id: string) {
    window.history.pushState({ preview: id }, "")
    setSelectedReport(id)
  }
  useEffect(() => {
    const restore = (event: PopStateEvent) => setSelectedReport(event.state?.preview ?? null)
    window.addEventListener("popstate", restore)
    return () => window.removeEventListener("popstate", restore)
  }, [])

  return (
    <div className="reports-page">
      <header className="reports-heading">
        <div className="reports-width">
          <div>
            <p><UserRound size={15} aria-hidden="true" />Vipan Kumar Garg</p>
            <h1>PDF reports</h1>
          </div>
          <a href="/"><ArrowLeft size={16} aria-hidden="true" />Medical History</a>
        </div>
      </header>
      <main>
        <div className="reports-filters" role="search" aria-label="Find a PDF report">
          <div className="reports-width">
            <label>Search reports
              <span className="report-search">
                <Search size={18} aria-hidden="true" />
                <input ref={search} type="search" placeholder="Test, date or hospital" autoComplete="off"
                  value={filters.search} onChange={e => update({ search: e.target.value })} />
              </span>
            </label>
            <label>Test type
              <select value={filters.test} onChange={e => update({ test: e.target.value as ReportFilters["test"] })}>
                <option value="">All tests &amp; records</option>
                {Object.entries(categories).map(([group, keys]) => (
                  <optgroup key={group} label={group}>
                    {keys.map(key => <option key={key} value={key}>{testLabels[key]}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <div className="report-period" data-range={range}>
              {range ? <>
                <label>From<input type="date" value={filters.from} onChange={e => update({ from: e.target.value })} /></label>
                <label>To<input type="date" value={filters.to} onChange={e => update({ to: e.target.value })} /></label>
              </> : <>
                <label>Year
                  <select value={filters.year} onChange={e => update({ year: e.target.value })}>
                    <option value="">All years</option>
                    {years.map(year => <option key={year}>{year}</option>)}
                  </select>
                </label>
                <label>Month
                  <select value={filters.month} onChange={e => update({ month: e.target.value })}>
                    <option value="">All months</option>
                    {months.map((month, i) => <option key={month} value={String(i + 1).padStart(2, "0")}>{month}</option>)}
                  </select>
                </label>
              </>}
              <button onClick={() => {
                setRange(!range)
                update({ year: "", month: "", from: "", to: "" })
              }}><CalendarDays size={16} aria-hidden="true" />{range ? "Year & month" : "Date range"}</button>
            </div>
          </div>
        </div>

        <div className="reports-width">
          <div className="report-summary">
            <p role="status">{results.length}{filtered && " of " + allReports.length} reports</p>
            {filtered && <button onClick={clear}><X size={15} aria-hidden="true" />Clear filters</button>}
            <label><ArrowUpDown size={15} aria-hidden="true" />
              <select aria-label="Sort by date" value={oldest ? "oldest" : "newest"} onChange={e => setOldest(e.target.value === "oldest")}>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </label>
          </div>
          {results.length ? (
            <div className="report-list">
              <div className="report-grid report-columns" aria-hidden="true">
                <span>Test or visit date</span><span>Report &amp; provider</span><span>Tests &amp; records</span><span>PDF</span>
              </div>
              <ul aria-label="PDF reports">
                {results.map(match => (
                  <ReportRow key={match.report.id} match={match} selectedReport={selectedReport} open={open} />
                ))}
              </ul>
            </div>
          ) : (
            <div className="report-empty">
              <Search size={24} aria-hidden="true" />
              <h2>{invalidRange ? "Check the date range" : "No matching reports"}</h2>
              <p>{invalidRange ? "The end date must be on or after the start date." : "Try a different test, date or keyword."}</p>
              <button onClick={clear}>Show all reports</button>
            </div>
          )}
          <footer className="report-footer">
            <span>Last Updated: December 2026</span>
            <button onClick={() => { window.scrollTo(0, 0); search.current?.focus() }}>
              <ArrowUp size={15} aria-hidden="true" />Back to filters
            </button>
          </footer>
        </div>
      </main>
      {preview && <ReportViewer key={preview.report.id} match={preview} />}
    </div>
  )
}
