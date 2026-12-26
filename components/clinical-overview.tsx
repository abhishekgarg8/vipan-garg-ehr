import {
  AlertTriangle, ArrowRight, FileText, FlaskConical, History, Microscope, ShieldAlert,
} from "lucide-react"
import {
  clinicalSources, decemberReport, decemberResults, latestFinalPanel, latestPanel, latestResults,
  panelResults, resultHref, shortDate, teclistamabRecord, type Analyte,
} from "@/lib/clinical-data"
import { OverviewLabs } from "./overview-labs"

const discharge = clinicalSources.discharge.href
const summary = "/reports/2026-july-pgi-discharge-summary.pdf"
const doses = teclistamabRecord.documentedDoses
const wbc = decemberResults.find(row => row.analyte === "tlc")!
const pendingPanel = latestResults.find(row => row.analyte === "kappa")!
const finalResults = panelResults.filter(row => row.sourceId === latestFinalPanel.sourceId)

function FinalValue({ test }: { test: Analyte }) {
  const result = finalResults.find(row => row.analyte === test)!
  return <a href={resultHref(result)}>{result.raw}</a>
}

function KeyFindings() {
  return (
    <div className="summary-grid safety-row">
      <article className="safety-note critical-note">
        <AlertTriangle size={21} aria-hidden="true" />
        <div>
          <h2>Critical WBC <span>{wbc.raw} ×10⁹/L</span></h2>
          <p>Provisional CBC. Differential pending. ANC unavailable.</p>
        </div>
        <a className="note-link" href={resultHref(wbc)}>
          <FileText size={14} aria-hidden="true" />{shortDate(wbc.date)}
        </a>
      </article>
      <article className="safety-note reaction-note">
        <ShieldAlert size={21} aria-hidden="true" />
        <div>
          <h2>Documented drug reactions</h2>
          <p><strong>Lenalidomide</strong> — DRESS <span className="reaction-divider">·</span> <strong>Carfilzomib</strong> — TMA with CKD</p>
        </div>
        <a className="note-link" href={discharge + "#page=2"}>
          <FileText size={14} aria-hidden="true" />PGI · Jul 2026
        </a>
      </article>
    </div>
  )
}

function Course() {
  return (
    <article className="summary-panel course-panel">
      <div className="panel-heading">
        <h2><History aria-hidden="true" />Clinical course</h2>
        <a href="#timeline">Full timeline <ArrowRight aria-hidden="true" /></a>
      </div>
      <dl className="course-list">
        <div>
          <dt>Nov 2026</dt>
          <dd><strong>Lung infection.</strong> <a href={clinicalSources.lungInfection.href + "#page=26"}>BAL culture</a> grew <i>P. aeruginosa</i>. Family reports 7 days of IV Tazact + levofloxacin.</dd>
        </div>
        <div>
          <dt>Jun–Jul 2026</dt>
          <dd><strong>Teclistamab.</strong> <a href={discharge + "#page=3"}>{doses.length} doses documented</a> through {shortDate(doses[doses.length - 1].date)}. Later doses were planned. Current regimen unconfirmed.</dd>
        </div>
        <div>
          <dt>2024–25</dt>
          <dd><strong>Relapse.</strong> Carfilzomib-based salvage complicated by <a href="/reports/2024-sep-renal-hospitalization.pdf#page=142">AKI requiring dialysis</a>. Subsequent daratumumab and pomalidomide maintenance.</dd>
        </div>
        <div>
          <dt>2022–23</dt>
          <dd><strong>Initial therapy.</strong> <a href={summary + "#page=2"}>Induction with daratumumab and bortezomib</a>, then bortezomib maintenance. MRD negative in Dec 2022.</dd>
        </div>
      </dl>
    </article>
  )
}

function MyelomaMonitoring() {
  return (
    <article className="summary-panel disease-panel">
      <div className="panel-heading">
        <h2><Microscope aria-hidden="true" />Myeloma monitoring</h2>
        <a href="#charts">Charts <ArrowRight aria-hidden="true" /></a>
      </div>
      <dl className="monitoring-list">
        <div>
          <dt><a href={resultHref(pendingPanel)}>{shortDate(latestPanel.specimenDate)}</a><span className="pending-status">{latestPanel.status}</span></dt>
          <dd>Free light chains, SPEP and immunotyping pending. The December labs did not include these tests.</dd>
        </div>
        <div>
          <dt><a href={clinicalSources[latestFinalPanel.sourceId].href}>{shortDate(latestFinalPanel.specimenDate)}</a><span>Last final panel</span></dt>
          <dd>FLC κ <FinalValue test="kappa" /> and λ <FinalValue test="lambda" /> mg/L, ratio <FinalValue test="ratio" />. M-spike <FinalValue test="mSpike" /> g/dL (uncertain). IFE showed <FinalValue test="ife" />.</dd>
        </div>
        <div>
          <dt><a href="/reports/bone-marrow-may-2026.pdf#page=2">25 Apr 2026</a></dt>
          <dd>Marrow flow MRD positive at <strong>0.0017%</strong>.</dd>
        </div>
      </dl>
    </article>
  )
}

export function ClinicalOverview() {
  return (
    <>
      <KeyFindings />
      <div className="summary-grid overview-body">
        <Course />
        <article className="summary-panel lab-panel">
          <div className="panel-heading">
            <h2><FlaskConical aria-hidden="true" />Recent labs</h2>
            <a href="#markers">Lab details <ArrowRight aria-hidden="true" /></a>
          </div>
          <p className="lab-context">Flags and reference ranges apply to {shortDate(decemberReport.specimenDate)}.</p>
          <OverviewLabs />
          <p className="lab-key"><span className="screen-only">Select a result to see its source. </span>A dash means no value was listed.</p>
        </article>
        <MyelomaMonitoring />
      </div>
      <div className="overview-background">
        <p><strong>Other history</strong> Asthma, hypertension, prediabetes, thyroid disorder and BPH.</p>
        <a href="#profile">Patient profile <ArrowRight aria-hidden="true" /></a>
      </div>
    </>
  )
}
