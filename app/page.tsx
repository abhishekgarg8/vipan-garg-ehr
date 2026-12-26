"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  type TooltipProps,
} from "recharts"
import Link from "next/link"
import { Activity, FileText, Printer } from "lucide-react"
import { HistoryView } from "@/components/history-view"
import "./medical-history.css"
import { allReports } from "@/lib/reports"
import { chartSeries, chartValue, clinicalLabels, clinicalSources, decemberReport, decemberResults, historicalIgChartValue, historicalIgLimits, latestFinalPanel, latestPanel, latestResults, legacySortKey, panelDates, panelReportedTime, panelResults, resultHref, shortDate, teclistamabRecord, type Analyte, type ClinicalResult } from "@/lib/clinical-data"

// Historical month-level summaries retained; exact specimen dates were not established for these arrays.
const kappaFLCData = [
  { date: "May 2022", value: 857, event: "Diagnosis" },
  { date: "Jul 2022", value: 16.97, event: "After 4 cycles" },
  { date: "Feb 2023", value: 8.08, event: "Nadir (best)" },
  { date: "May 2023", value: 16.65, event: "Maintenance" },
  { date: "Aug 2023", value: 23.08, event: "Pre-USA trip" },
  { date: "Dec 2023", value: 56.82, event: "Relapse suspected" },
  { date: "Jan 2024", value: 92.94, event: "Relapse confirmed" },
  { date: "May 2024", value: 21, event: "During salvage" },
  { date: "Dec 2024", value: 20.31, event: "Post-AKI" },
  { date: "Feb 2025", value: 46.57, event: "Maintenance" },
  { date: "Aug 2025", value: 38.71, event: "Maintenance" },
  { date: "Dec 2025", value: 37.53, event: "Maintenance" },
  { date: "Apr 2026", value: 97.65, event: "Disease escape" },
]

const eGFRData = [
  { date: "Jan 2023", value: 80, status: "Normal" },
  { date: "Aug 2023", value: 60, status: "Mild decline" },
  { date: "Dec 2023", value: 59, status: "Borderline" },
  { date: "Feb 2025", value: 40, status: "G3b CKD" },
  { date: "Aug 2025", value: 43, status: "G3b CKD" },
  { date: "Sep 2025", value: 40.26, status: "G3b CKD" },
  { date: "Oct 2025", value: 41.62, status: "G3b CKD" },
  { date: "Nov 2025", value: 48.12, status: "G3a improving" },
  { date: "Dec 2025", value: 51.67, status: "G3a improving" },
  { date: "Jan 2026", value: 51.22, status: "G3a" },
  { date: "Feb 2026", value: 44.57, status: "G3b decline" },
  { date: "Mar 2026", value: 45.21, status: "G3a/b border" },
  { date: "Apr 2026", value: 40, status: "G3b CKD" },
]

const immunoglobulinData = [
  { date: "Dec 2024", IgG: 684, IgA: 33, IgM: 21 },
  { date: "Feb 2025", IgG: 736, IgA: 52.7, IgM: 21 },
  { date: "Aug 2025", IgG: 515, IgA: 59.1, IgM: 21 },
  { date: "Apr 2026", IgG: 752, IgA: 88.4, IgM: 21 },
]

const hemoglobinData = [
  { date: "Feb 2023", value: 11.5 },
  { date: "May 2023", value: 11.7 },
  { date: "Aug 2023", value: 11.0 },
  { date: "Dec 2023", value: 10.4 },
  { date: "Feb 2025", value: 11.9 },
  { date: "Aug 2025", value: 11.1 },
  { date: "Sep 2025", value: 11.4 },
  { date: "Oct 2025", value: 11.3 },
  { date: "Nov 2025", value: 12.5 },
  { date: "Dec 2025", value: 12.2 },
  { date: "Jan 2026", value: 11.8 },
  { date: "Feb 2026", value: 12.0 },
  { date: "Mar 2026", value: 12.6 },
  { date: "Apr 2026", value: 12.4 },
]

const ancData = [
  { date: "Feb 2025", value: 1.73 },
  { date: "Aug 2025", value: 1.48 },
  { date: "Sep 2025", value: 1.60 },
  { date: "Oct 2025", value: 1.56 },
  { date: "Nov 2025", value: 2.80 },
  { date: "Dec 2025", value: 2.21 },
  { date: "Jan 2026", value: 1.42 },
  { date: "Feb 2026", value: 1.33 },
  { date: "Mar 2026", value: 1.10 },
  { date: "Apr 2026", value: 1.45 },
]

const plateletData = [
  { date: "Feb 2025", value: 167 },
  { date: "Aug 2025", value: 141 },
  { date: "Sep 2025", value: 200 },
  { date: "Oct 2025", value: 131 },
  { date: "Nov 2025", value: 236 },
  { date: "Dec 2025", value: 243 },
  { date: "Jan 2026", value: 178 },
  { date: "Feb 2026", value: 149 },
  { date: "Mar 2026", value: 123 },
  { date: "Apr 2026", value: 110 },
]

export default function MedicalHistory() {
  return (
    <div className="record-sheet">
      <header className="record-header">
        <div className="history-width">
          <div className="record-meta">
            <Activity aria-hidden="true" size={19} />
            <span>Medical history</span>
            <span className="record-date">records through {shortDate(decemberReport.reportedDate)}</span>
          </div>
          <div className="record-identity">
            <h1>Vipan Kumar Garg</h1>
            <a href={clinicalSources.december.href + "#page=1"} aria-label="Age 69 and male sex as recorded on 21 December 2026">69 years · Male</a>
          </div>
          <p className="record-diagnosis">
            <a href={clinicalSources.discharge.href + "#page=2"}>IgG kappa multiple myeloma</a>
            <span>Diagnosed Jun 2022 · Relapsed/refractory (Jul 2026)</span>
          </p>
          <div className="record-actions">
            <button type="button" onClick={() => window.print()} aria-label="Print summary">
              <Printer size={17} aria-hidden="true" /><span>Print summary</span>
            </button>
            <Link href="/reports" aria-label={`PDF reports, ${allReports.length} files`}>
              <FileText size={17} aria-hidden="true" /><span>PDF reports</span><span className="file-count">{allReports.length} files</span>
            </Link>
          </div>
        </div>
      </header>

      <HistoryView>
        <section id="profile">
          <Card>
            <CardHeader><h2 className="text-xl font-semibold">Patient profile</h2></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-slate-900 mb-3">Basic information</h3>
                  <table className="w-full text-sm">
                    <tbody>
                      <tr className="border-b"><td className="py-2 text-slate-500">Name</td><td className="py-2 font-medium">Vipan Kumar Garg (= Vipin Kumar Garg)</td></tr>
                      <tr className="border-b"><td className="py-2 text-slate-500">Age ({shortDate(decemberReport.specimenDate)} specimen)</td><td className="py-2 font-medium"><a className="text-blue-700 underline" href={clinicalSources.december.href + "#page=1"}>69 years</a></td></tr>
                      <tr className="border-b"><td className="py-2 text-slate-500">Height / Weight</td><td className="py-2 font-medium">5&apos;11&quot; / 74 kg (historical)</td></tr>
                      <tr><td className="py-2 text-slate-500">Blood type</td><td className="py-2 font-medium">B+ve</td></tr>
                    </tbody>
                  </table>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 mb-3">Family history</h3>
                  <div className="space-y-2 text-sm leading-relaxed text-slate-700">
                    <p>The <a className="text-blue-700 underline" href="/reports/2024-apr-ehr-history-car-t-bmt.pdf#page=1">personal history</a> reports multiple myeloma in his mother and maternal uncle.</p>
                    <p>The <a className="text-blue-700 underline" href="/reports/2026-july-pgi-discharge-summary.pdf#page=3">July 2026 discharge summary</a> records no family history of malignancy. These accounts differ.</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-slate-900 mb-3">Comorbidities</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="text-left py-2 px-3 font-medium">Condition</th>
                        <th className="text-left py-2 px-3 font-medium">Previously recorded management</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b"><td className="py-2 px-3">Asthma (~20 years)</td><td className="py-2 px-3">Foracort 200 inhaler + Montair LC (daily)</td></tr>
                      <tr className="border-b"><td className="py-2 px-3">Hypertension (~5 years)</td><td className="py-2 px-3">Telmisartan 40mg (daily)</td></tr>
                      <tr className="border-b"><td className="py-2 px-3">Pre-diabetes (since Jan 2022)</td><td className="py-2 px-3">Monitored; HbA1c maintained ~5.5–6.1</td></tr>
                      <tr className="border-b"><td className="py-2 px-3">Thyroid disorder (~5 years)</td><td className="py-2 px-3">Previously treated and reported as controlled</td></tr>
                      <tr><td className="py-2 px-3">BPH (Prostate)</td><td className="py-2 px-3">Alfuzosin 10mg (daily)</td></tr>
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-slate-500 mt-3">These are historical medication entries. Current use is unverified.</p>
              </div>
            </CardContent>
          </Card>
        </section>

        <section id="timeline">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">Medical timeline</h2>
                <div className="year-links" role="group" aria-label="Jump to year">
                  {[2022, 2023, 2024, 2025, 2026].map(year => (
                    <button key={year} type="button" onClick={() => {
                      const event = document.getElementById("year-" + year)
                      event?.focus({ preventScroll: true })
                      event?.scrollIntoView({ block: "start" })
                    }}>{year}</button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="relative space-y-0">
                {/* Timeline line */}
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-200" />
                
                {/* April 2022 */}
                <TimelineEvent 
                  yearAnchor={2022}
                  date="April 2022"
                  title="Symptom Onset — Back Pain + COVID-19"
                  color="yellow"
                >
                  <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                    <li>Began complaining of back pain</li>
                    <li>Contracted COVID-19 concurrently</li>
                    <li>Blood test: <strong>ESR = 90 mm/hr</strong> (severely elevated; normal &lt;20)</li>
                    <li>No diagnosis yet. Further workup initiated.</li>
                  </ul>
                </TimelineEvent>

                {/* May 2022 */}
                <TimelineEvent 
                  date="May 2022" 
                  title="Fall + First Blood Tests Suggesting MM"
                  color="yellow"
                >
                  <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                    <li>Patient fell in bathroom, lost consciousness — attributed to hypertension</li>
                    <li>Chest X-rays: no fractures detected</li>
                    <li><strong>Serum Kappa FLC = 857 mg/L</strong> (normal: 3.3–19.4)</li>
                    <li>Kappa/Lambda Ratio = 48.3</li>
                    <li><strong>M Spike = 2.1 g/dL</strong></li>
                  </ul>
                </TimelineEvent>

                {/* June 2022 */}
                <TimelineEvent 
                  date="June 2022" 
                  title="Multiple Myeloma DIAGNOSIS CONFIRMED"
                  color="red"
                >
                  <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                    <li>Bone Marrow Biopsy + Serum Protein Electrophoresis: <strong>MM confirmed</strong></li>
                    <li>MRI Spine: D1 and D6 vertebral collapse (compression fractures)</li>
                    <li><a className="text-blue-700 underline" href="/reports/2022-diagnosis-bone-marrow-fish.pdf#page=5">FISH</a> showed 3–4 copies of 1q21 and 1p32 in 10% of cells</li>
                    <li>Bone lesions were present. The personal history lists no hypercalcemia, anemia or renal impairment at diagnosis.</li>
                    <li>Treatment started 20 June 2022 per the <a href="/reports/2024-apr-ehr-history-car-t-bmt.pdf#page=1" className="text-blue-700 underline">personal history</a>.</li>
                  </ul>
                </TimelineEvent>

                {/* July-Oct 2022 */}
                <TimelineEvent 
                  date="July–October 2022" 
                  title="DaraVCD Chemotherapy — 5 Cycles"
                  color="blue"
                >
                  <div className="text-sm text-slate-600 space-y-3">
                    <p>12 total Dara infusions; 16 weekly Bortezomib injections.</p>
                    <div className="bg-green-50 border border-green-200 rounded p-3">
                      <p className="font-medium text-green-800">Response after 4 cycles:</p>
                      <ul className="list-disc list-inside mt-1 text-green-700">
                        <li>Kappa FLC: 857 → <strong>16.97 mg/L</strong> (&gt;98% reduction)</li>
                        <li>M Spike: 2.1 → <strong>0.22 g/dL</strong></li>
                        <li>K/L ratio: 48.3 → <strong>1.45</strong> (near normal)</li>
                      </ul>
                      <p className="mt-2 font-semibold text-green-800">Assessment: Very Good Partial Response (VGPR) or better</p>
                    </div>
                  </div>
                </TimelineEvent>

                {/* December 2022 */}
                <TimelineEvent 
                  date="December 2022" 
                  title="MRD NEGATIVE — Complete Remission"
                  color="green"
                >
                  <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                    <li><strong>MRD test: NEGATIVE</strong> (no detectable disease)</li>
                    <li>PET scan: No new lesions</li>
                    <li><strong>Complete Remission (CR) achieved</strong></li>
                    <li><a className="text-blue-700 underline" href="/reports/2026-july-pgi-discharge-summary.pdf#page=2">Autologous stem cell transplant (ASCT) deferred</a> after response</li>
                  </ul>
                </TimelineEvent>

                {/* Jan-Aug 2023 */}
                <TimelineEvent 
                  yearAnchor={2023}
                  date="January–August 2023"
                  title="Maintenance Therapy + Serial Monitoring"
                  color="blue"
                >
                  <div className="text-sm text-slate-600">
                    <p className="mb-2"><strong>Regimen:</strong> Bortezomib 1.25mg SC biweekly + Quarterly Zoledronic acid</p>
                    <p>Patient had good quality of life; eGFR stable but declining gradually.</p>
                  </div>
                </TimelineEvent>

                {/* August 2023 */}
                <TimelineEvent 
                  date="August 2023" 
                  title="Repeat PET + MRD Both NEGATIVE — Patient Travels to USA"
                  color="green"
                >
                  <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                    <li><strong>MRD: NEGATIVE</strong> (sustained remission)</li>
                    <li>PET scan: No new active lesions</li>
                    <li>Patient declared in <strong>continued complete remission</strong></li>
                    <li>Traveled to USA and lived a completely normal lifestyle for 3 months</li>
                  </ul>
                </TimelineEvent>

                {/* December 2023 */}
                <TimelineEvent 
                  date="December 2023" 
                  title="Kappa FLC Rising — Relapse SUSPECTED"
                  color="orange"
                >
                  <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                    <li>Kappa FLC: 23.08 → <strong>56.82</strong> (more than doubled)</li>
                    <li>M Spike reappeared at <strong>0.24 g/dL</strong></li>
                    <li>K/L ratio: <strong>3.29</strong> (above normal)</li>
                    <li>eGFR: 59.06 (borderline CKD G2/G3)</li>
                    <li>Suspicion of <strong>biochemical relapse</strong> raised</li>
                  </ul>
                </TimelineEvent>

                {/* January 2024 */}
                <TimelineEvent 
                  yearAnchor={2024}
                  date="January 2024"
                  title="Repeat Testing Confirms Relapse"
                  color="red"
                >
                  <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                    <li>Kappa FLC = <strong>92.94 mg/L</strong></li>
                    <li>K/L ratio: <strong>5.065</strong> — nearly 4× upper normal limit</li>
                    <li><strong>Relapse confirmed biochemically beyond doubt</strong></li>
                  </ul>
                </TimelineEvent>

                {/* February 2024 */}
                <TimelineEvent 
                  date="February 2024" 
                  title="Bone Marrow + PET Scan — Structural Relapse Confirmed"
                  color="red"
                >
                  <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                    <li><a className="text-blue-700 underline" href="/reports/2024-apr-amrita-bmt-summary.pdf#page=2">10 February medical oncology consultation at Amrita</a></li>
                    <li>Bone Marrow Biopsy: Active myeloma infiltration confirmed</li>
                    <li>PET: Metabolically active lytic lesions (right 6th rib, left 8th rib, D6)</li>
                    <li>Left lung: fibronodules (infection/inflammation, NOT myeloma)</li>
                  </ul>
                </TimelineEvent>

                {/* March 2024 */}
                <TimelineEvent 
                  date="March 2024" 
                  title="CAR-T Cell Therapy Recommended"
                  color="purple"
                >
                  <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                    <li>The <a className="text-blue-700 underline" href="/reports/2024-apr-ehr-history-car-t-bmt.pdf#page=3">history through March</a> records a recommendation for CAR-T therapy.</li>
                    <li>Patient NOT eligible for ASCT (autologous stem cell transplant)</li>
                    <li>CAR-T not available in India at the time — could not be administered</li>
                  </ul>
                </TimelineEvent>

                <TimelineEvent 
                  date="Spring–September 2024"
                  title="Relapse Treatment — Carfilzomib-Based Regimen"
                  color="blue"
                >
                  <p className="text-sm text-slate-600">Six cycles of carfilzomib, daratumumab, pomalidomide and zoledronic acid through 4 September 2024. The <a className="text-blue-700 underline" href="/reports/2026-july-pgi-discharge-summary.pdf#page=2">PGI summary</a> dates initiation to March. The prior timeline listed April.</p>
                </TimelineEvent>

                <TimelineEvent date="June–August 2024" title="Kidney and myeloma monitoring" color="blue">
                  <ul className="space-y-2 text-sm text-slate-600">
                    <li><a className="text-blue-700 underline" href={clinicalSources.june2024.href}>6 June kidney panel</a> showed creatinine 1.69 mg/dL and CKD-EPI eGFR 43.77 mL/min/1.73m².</li>
                    <li><a className="text-blue-700 underline" href={clinicalSources.july2024.href}>19 July interim panel</a> reported kappa FLC 18.66 mg/L and no visible M-spike. Immunotyping was pending on 20 July.</li>
                    <li><a className="text-blue-700 underline" href={clinicalSources.august2024.href}>20 August blood and urine profile</a> recorded hemoglobin 11.9 g/dL and creatinine 1.27 mg/dL.</li>
                  </ul>
                </TimelineEvent>

                {/* September 2024 */}
                <TimelineEvent 
                  date="September 2024" 
                  title="Severe AKI / Renal Crisis After Carfilzomib"
                  color="red"
                >
                  <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                    <li>Anuric status with creatinine ~<strong>6.54 mg/dL</strong></li>
                    <li>Severe renal dysfunction, anemia, thrombocytopenia</li>
                    <li>Required dialysis for fluid overload</li>
                    <li><a className="text-blue-700 underline" href="/reports/2024-nov-kidney-biopsy-tma.pdf#page=1">Kidney biopsy</a> showed <strong>thrombotic microangiopathy (TMA)</strong></li>
                    <li>Diagnosis: Post-carfilzomib-induced TMA</li>
                  </ul>
                </TimelineEvent>

                <TimelineEvent date="September–October 2024" title="Blood counts, protein studies and kidney follow-up" color="blue">
                  <ul className="space-y-2 text-sm text-slate-600">
                    <li>The <a className="text-blue-700 underline" href={clinicalSources.september3.href}>3 September CBC</a> records a corrected platelet count of 135 ×10⁹/L. Synergy Hospital issued <a className="text-blue-700 underline" href="/reports/2024-september-07-synergy-orders.pdf">inpatient orders on 7 September</a>.</li>
                    <li>For the <a className="text-blue-700 underline" href="/reports/2024-sep-renal-hospitalization.pdf#page=90">11 September Medanta sample</a>, the <a className="text-blue-700 underline" href={clinicalSources.medantaSpep.href + "#page=1"}>electrophoresis sheet dated 12 September</a> shows no M-spike. The <a className="text-blue-700 underline" href={clinicalSources.medantaSpep.href + "#page=2"}>13 September immunofixation sheet</a> shows no monoclonal bands.</li>
                    <li>Creatinine was <a className="text-blue-700 underline" href={clinicalSources.septemberMax.href + "#page=5"}>5.23 mg/dL on 26 September</a>, <a className="text-blue-700 underline" href={clinicalSources.septemberMax.href + "#page=8"}>5.39 on 30 September</a> and <a className="text-blue-700 underline" href={clinicalSources.october2024.href}>3.71 on 7 October</a>.</li>
                  </ul>
                </TimelineEvent>

                {/* Dec 2024 - Aug 2025 */}
                <TimelineEvent 
                  yearAnchor={2025}
                  date="December 2024 – August 2025"
                  title="Post-AKI Monitoring + Maintenance Therapy"
                  color="blue"
                >
                  <div className="text-sm text-slate-600 space-y-2">
                    <p><strong>Maintenance from Jan 2025:</strong> Daratumumab + Tab Pomalidomide</p>
                    <p><strong>Aug 2025 plan:</strong> Daratumumab 1200mg monthly, Denosumab 120mg every 3 months, Pomalidomide 2mg (3 weeks on / 1 week off)</p>
                    <div className="bg-amber-50 border border-amber-200 rounded p-3 mt-2">
                      <p><strong><a className="text-blue-700 underline" href="/reports/2025-feb-myeloma-panel-mrd.pdf#page=14">Feb 2025 MRD</a></strong> · Nil / no residual clonal plasma cells detected (~4.8 million events)</p>
                      <p className="text-amber-700 mt-1 text-xs">Note: Serum markers still showed persistent low-level IgG-kappa disease</p>
                    </div>
                  </div>
                </TimelineEvent>

                <TimelineEvent date="21 May 2025" title="Myeloma and kidney panels" color="blue">
                  <div className="space-y-2 text-sm text-slate-600">
                    <p>The <a className="text-blue-700 underline" href={clinicalSources.mayPanel2025.href}>09:21 myeloma sample</a> showed hemoglobin 10.60 g/dL, kappa FLC 48.70 mg/L and a reported K/L ratio of 2.530. The final report of 24 May marked the M-spike as uncertain (? 0.2 g/dL).</p>
                    <p>Lab-reported eGFR was 39 mL/min/1.73m² at 09:21 and 37 mL/min/1.73m² in the separate <a className="text-blue-700 underline" href={clinicalSources.may2025.href}>09:23 kidney sample</a>.</p>
                  </div>
                </TimelineEvent>

                {/* August 2025 */}
                <TimelineEvent 
                  date="20 August 2025"
                  title="Interim Myeloma Panel (Dr. Lal PathLabs)"
                  color="blue"
                >
                  <div className="text-sm text-slate-600 space-y-2">
                    <p>Immunotyping was pending in the <a className="text-blue-700 underline" href="/reports/2025-aug-myeloma-screening-panel.pdf#page=13">21 August interim report</a>.</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Beta-2 Microglobulin: <strong>10,244 ng/mL</strong></li>
                      <li>Kappa FLC: 38.71 mg/L (2x ULN)</li>
                      <li>IgG: <strong>515 mg/dL</strong> (below normal)</li>
                      <li>IgM: &lt;21 mg/dL (below the reported interval)</li>
                      <li>eGFR: 43 mL/min (G3b CKD)</li>
                      <li>ANC: 1.48 (neutropenia)</li>
                    </ul>
                  </div>
                </TimelineEvent>

                {/* Jul-Dec 2025 Serial Monitoring */}
                <TimelineEvent 
                  date="July – December 2025" 
                  title="Serial KFT + CBC Monitoring (Max Lab)"
                  color="blue"
                >
                  <div className="text-sm text-slate-600 space-y-2">
                    <p><a className="text-blue-700 underline" href={clinicalSources.july2025.href}>23 July kidney function and CBC</a> and <a className="text-blue-700 underline" href="/reports/2025-kft-cbc.pdf">25 December follow-up</a>.</p>
                    <div className="bg-green-50 border border-green-200 rounded p-3">
                      <p className="font-medium text-green-800">Positive trend:</p>
                      <ul className="list-disc list-inside mt-1 text-green-700">
                        <li>Creatinine declining: 1.86 → 1.46 mg/dL</li>
                        <li>eGFR improving: 38.74 → 51.67 (CKD-EPI)</li>
                      </ul>
                    </div>
                    <div className="bg-red-50 border border-red-200 rounded p-3">
                      <p className="font-medium text-red-800">Concerns:</p>
                      <ul className="list-disc list-inside mt-1 text-red-700">
                        <li>Potassium rising: 4.91 → <strong>6.25 mmol/L (CRITICAL)</strong></li>
                        <li>ANC was 1.69 on 23 July, 2.8 on 24 November and 2.21 ×10⁹/L on 25 December.</li>
                      </ul>
                    </div>
                  </div>
                </TimelineEvent>

                {/* December 2025 */}
                <TimelineEvent 
                  date="December 2025" 
                  title="Myeloma Panel — FLC + SPE (Max Lab)"
                  color="blue"
                >
                  <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                    <li>Kappa FLC: 37.53 mg/L (~2x ULN)</li>
                    <li>K/L Ratio: 2.21</li>
                    <li>M-Spike: 0.11 g/dL (present in gamma region)</li>
                    <li>Hypogammaglobulinemia present</li>
                  </ul>
                </TimelineEvent>

                {/* Jan-Mar 2026 Serial Monitoring */}
                <TimelineEvent 
                  yearAnchor={2026}
                  date="January – March 2026"
                  title="Serial KFT + CBC Monitoring (Max Lab)"
                  color="orange"
                >
                  <div className="text-sm text-slate-600 space-y-2">
                    <div className="bg-amber-50 border border-amber-200 rounded p-3">
                      <p className="font-medium text-amber-800">eGFR fluctuating:</p>
                      <p className="text-amber-700">51.22 (Jan) → 44.57 (Feb) → 45.21 (Mar) — returned toward G3b</p>
                    </div>
                    <div className="bg-red-50 border border-red-200 rounded p-3">
                      <p className="font-medium text-red-800">Worsening trends:</p>
                      <ul className="list-disc list-inside mt-1 text-red-700">
                        <li>ANC declining: 1.42 → 1.33 → <strong>1.10</strong> (approaching grade 3)</li>
                        <li>Platelets declining: 178 → 149 → 123</li>
                        <li>Potassium persistently elevated: 5.69–5.80 mmol/L</li>
                      </ul>
                    </div>
                  </div>
                </TimelineEvent>

                {/* March 2026 PET-CT */}
                <TimelineEvent 
                  date="March 2026" 
                  title="Whole Body PET-CT Scan (Max Healthcare)"
                  color="green"
                >
                  <div className="text-sm text-slate-600 space-y-2">
                    <p className="font-medium">Comparison vs Feb 2024:</p>
                    <div className="bg-green-50 border border-green-200 rounded p-3">
                      <p className="font-medium text-green-800">Favourable findings:</p>
                      <ul className="list-disc list-inside mt-1 text-green-700">
                        <li>D5–D7 paravertebral soft tissue: SUVmax 5.8 → 4.9, size decreased</li>
                        <li>Right 6th rib: Resolution of FDG avidity</li>
                        <li>Left 8th rib: Resolution of FDG avidity</li>
                      </ul>
                    </div>
                    <div className="bg-amber-50 border border-amber-200 rounded p-3">
                      <p className="font-medium text-amber-800">Residual disease:</p>
                      <p className="text-amber-700">Non-FDG avid lytic lesions persist across sternum, vertebrae, ribs, sacrum, pelvic bones</p>
                    </div>
                    <p className="text-xs text-slate-500 italic">Imaging findings from March 2026; later blood tests do not establish a new imaging outcome.</p>
                  </div>
                </TimelineEvent>

                {/* April 2026 */}
                <TimelineEvent 
                  date="April 2026" 
                  title="Comprehensive Monitoring - April Results"
                  color="red"
                >
                  <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                    <li>Kappa FLC: <strong>97.65 mg/L</strong></li>
                    <li>K/L ratio: <strong>4.367</strong></li>
                    <li>eGFR: <strong>40</strong> (CKD G3b)</li>
                    <li>Calcium: 10.40 mg/dL (high)</li>
                    <li>Potassium: 5.54 mEq/L (high)</li>
                    <li>ANC: 1.45 (neutropenia)</li>
                    <li>Platelets: 110 (thrombocytopenia)</li>
                  </ul>
                </TimelineEvent>

                {/* April-May 2026 Bone Marrow */}
                <TimelineEvent 
                  date="April–May 2026" 
                  title="Bone Marrow + Flow Cytometry MRD (PGIMER)"
                  color="red"
                >
                  <div className="text-sm text-slate-600 space-y-2">
                    <p><strong>Bone Marrow Aspiration (24 Apr):</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Plasma cells: <strong>2%</strong> (right imprint 3%, left 1%)</li>
                      <li>Cellularity: 30–40%</li>
                      <li>Trephine: No interstitial increase in plasma cells</li>
                    </ul>
                    <div className="bg-red-50 border border-red-200 rounded p-3 mt-2">
                      <p className="font-medium text-red-800">Flow Cytometry MRD (25 Apr):</p>
                      <ul className="list-disc list-inside mt-1 text-red-700">
                        <li>MRD: <strong>POSITIVE (0.0017%)</strong></li>
                        <li>Events acquired: 2.9 million</li>
                        <li>Immunophenotype: CD38+, CD56+, CD117+, cytoKappa+</li>
                      </ul>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">The <a className="text-blue-700 underline" href="/reports/bone-marrow-may-2026.pdf">April marrow and flow cytometry reports</a> provide the dated assay. The <a className="text-blue-700 underline" href="/reports/2026-july-pgi-discharge-summary.pdf#page=12">July discharge summary</a> also lists MRD 0.012% without a specimen date.</p>
                  </div>
                </TimelineEvent>

                <TimelineEvent date="28 May 2026 (final 30 May)" title="Final Myeloma Monitoring Panel" color="blue">
                  <p className="text-sm text-slate-600">Kappa FLC 130.32 mg/L; lambda 22.81 mg/L; reported ratio 5.713. M-spike 0.30 g/dL. Creatinine 2.08 mg/dL; lab-reported eGFR 34 mL/min/1.73m². Hemoglobin 11.60 g/dL; platelets 110 ×10⁹/L.</p>
                  <a className="text-sm text-blue-700 underline" href={clinicalSources.may.href}>Final report, pp. 1-11</a>
                </TimelineEvent>
                <TimelineEvent date="27 June - 15 July 2026" title="PGI Admission and Teclistamab Initiation" color="purple">
                  <p className="text-sm text-slate-600">Signed source records document admission on 27 June and discharge on 15 July. Teclistamab doses are documented on 30 June, 3 July, 7 July and 14 July. Later listed doses were plans, not confirmed administrations.</p>
                  <p className="text-sm text-slate-600 mt-2">Inpatient source labs include 11, 13 and 14 July. On 14 July: hemoglobin 11.1 g/dL, ANC 3.9 ×10⁹/L, platelets 75 ×10⁹/L; creatinine 1.35 mg/dL, potassium 4.43 mmol/L. These are requisition dates; no eGFR is reported in these inpatient pages.</p>
                  <div className="flex flex-wrap gap-3 mt-2 text-sm text-blue-700 underline">
                    <a href="/reports/2026-july-pgi-treatment-plans.pdf">June and July treatment plans</a>
                    <a href={clinicalSources.discharge.href}>Signed discharge source, pp. 1-3</a>
                    <a href={clinicalSources.pgi.href + "#page=24"}>14 July haemogram, p. 24</a>
                    <a href={clinicalSources.pgi.href + "#page=1"}>14 July chemistry, p. 1</a>
                  </div>
                </TimelineEvent>
                {panelDates.filter(panel => panel.specimenDate > teclistamabRecord.dischargeDate).map(panel => {
                  const result = (analyte: Analyte) => panelResults.find(row => row.sourceId === panel.sourceId && row.analyte === analyte)!
                  return [panel.sourceId === "november" && <TimelineEvent key="lungInfection" date="November 2026" title="Lung Infection - Family-Reported History" color="orange">
                    <p className="text-sm text-slate-600">Family reports a lung infection detected in November 2026 and treated with IV Tazact + levofloxacin for 7 days. This is a historical course, not confirmed ongoing antibiotic use.</p>
                    <a className="text-sm text-blue-700 underline" href={clinicalSources.lungInfection.href}>Lung infection investigations and follow-up reports</a>
                  </TimelineEvent>, <TimelineEvent key={panel.sourceId} date={shortDate(panel.specimenDate) + " (" + panel.status.toLowerCase() + " " + shortDate(panel.reportedDate) + ")"} title={panel.status + " Myeloma Follow-up Panel"} color="blue">
                    {result("kappa").qualifier === "pending" ? <p className="text-sm text-slate-600">Free light chains, serum protein electrophoresis and immunotyping: pending (results to follow, p. 8). No FLC, K/L ratio, M-spike or IFE result is available in this Interim report.</p> : <p className="text-sm text-slate-600">Kappa FLC {result("kappa").raw} mg/L; lambda {result("lambda").raw} mg/L. {result("ratio").value === null ? result("ratio").raw : "Reported K/L ratio: " + result("ratio").raw + "."} M-spike: {result("mSpike").raw} g/dL; IFE: {result("ife").raw}.</p>}
                    <p className="text-sm text-slate-600 mt-2">Hemoglobin {result("hemoglobin").raw} g/dL; ANC {result("anc").raw} ×10⁹/L; platelets {result("platelets").raw} ×10⁹/L. Lab-reported eGFR {result("egfr").raw} mL/min/1.73m².</p>
                    <a className="text-sm text-blue-700 underline" href={clinicalSources[panel.sourceId].href}>{panel.status} source report</a>
                  </TimelineEvent>]
                })}
                <TimelineEvent date={shortDate(decemberReport.specimenDate)} title="Kidney function, CRP, urinalysis and provisional CBC" color="orange">
                  <p className="text-sm text-slate-600">Max Lab flagged total leukocytes of 2.0 ×10⁹/L as critical. The differential was pending and no ANC was reported. Hemoglobin was 11.5 g/dL and platelets were 172 ×10⁹/L.</p>
                  <p className="text-sm text-slate-600 mt-2">Creatinine was 1.29 mg/dL, CKD-EPI eGFR was 59.57 mL/min/1.73m² and CRP was 54.4 mg/L. Urine protein was reported as trace.</p>
                  <a className="text-sm text-blue-700 underline" href={clinicalSources.december.href}>21 December laboratory report</a>
                </TimelineEvent>
              </div>
            </CardContent>
          </Card>
        </section>

        <section id="treatment">
          <Card>
            <CardHeader><h2 className="text-xl font-semibold">Treatment history</h2></CardHeader>
            <CardContent>
              <p className="mb-4 text-sm leading-relaxed text-slate-700"><strong>Documented drug reactions.</strong> The <a className="text-blue-700 underline" href={clinicalSources.discharge.href + "#page=2"}>PGI discharge card</a> records lenalidomide-induced DRESS and carfilzomib-induced thrombotic microangiopathy with chronic kidney disease.</p>
              <div className="overflow-x-auto">
                <table className="therapy-table w-full text-sm">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="text-left py-3 px-4 font-medium">Treatment</th>
                      <th className="text-left py-3 px-4 font-medium">Period</th>
                      <th className="text-left py-3 px-4 font-medium">Regimen</th>
                      <th className="text-left py-3 px-4 font-medium">Context</th>
                      <th className="text-left py-3 px-4 font-medium">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td data-label="Treatment" className="py-3 px-4 font-medium">1st Line Induction</td>
                      <td data-label="Period" className="py-3 px-4">Jun–Oct 2022</td>
                      <td data-label="Regimen" className="py-3 px-4">DaraVCd (daratumumab, bortezomib, cyclophosphamide and dexamethasone). <a href="/reports/2026-july-pgi-discharge-summary.pdf#page=2" className="underline">Cyclophosphamide replaced initial lenalidomide.</a></td>
                      <td data-label="Context" className="py-3 px-4"><Badge className="bg-green-100 text-green-800 hover:bg-green-100">MRD negative in Dec 2022</Badge></td>
                      <td data-label="Duration" className="py-3 px-4">5 cycles (~5 months)</td>
                    </tr>
                    <tr className="border-b">
                      <td data-label="Treatment" className="py-3 px-4 font-medium">1st Line Maintenance</td>
                      <td data-label="Period" className="py-3 px-4">Jan–Aug 2023</td>
                      <td data-label="Regimen" className="py-3 px-4">Bortezomib 1.25mg SC biweekly + Quarterly Zoledronic acid</td>
                      <td data-label="Context" className="py-3 px-4"><Badge className="bg-green-100 text-green-800 hover:bg-green-100">MRD negative in Aug 2023</Badge></td>
                      <td data-label="Duration" className="py-3 px-4">~8 months</td>
                    </tr>
                    <tr className="border-b">
                      <td data-label="Treatment" className="py-3 px-4 font-medium">2nd Line Salvage</td>
                      <td data-label="Period" className="py-3 px-4">Spring–Sep 2024</td>
                      <td data-label="Regimen" className="py-3 px-4">Carfilzomib + Daratumumab + Zoledronic + Pomalidomide</td>
                      <td data-label="Context" className="py-3 px-4"><Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Complicated by AKI/TMA</Badge></td>
                      <td data-label="Duration" className="py-3 px-4">6 cycles</td>
                    </tr>
                    <tr>
                      <td data-label="Treatment" className="py-3 px-4 font-medium">Post-AKI Maintenance</td>
                      <td data-label="Period" className="py-3 px-4">Jan 2025 - historical record</td>
                      <td data-label="Regimen" className="py-3 px-4">Daratumumab monthly + Pomalidomide; Denosumab q3mo</td>
                      <td data-label="Context" className="py-3 px-4"><Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Previously documented maintenance</Badge></td>
                      <td data-label="Duration" className="py-3 px-4">Not confirmed current</td>
                    </tr>
                    <tr className="border-t">
                      <td data-label="Treatment" className="py-3 px-4 font-medium">Teclistamab initiation</td>
                      <td data-label="Period" className="py-3 px-4">30 Jun - 14 Jul 2026</td>
                      <td data-label="Regimen" className="py-3 px-4">Step-up doses of 0.06 and 0.3 mg/kg, then 1.5 mg/kg</td>
                      <td data-label="Context" className="py-3 px-4">Subsequent doses planned, administration unverified</td>
                      <td data-label="Duration" className="py-3 px-4">Four documented doses</td>
                    </tr>
                    <tr className="border-t">
                      <td data-label="Treatment" className="py-3 px-4 font-medium">Lung infection - historical course</td>
                      <td data-label="Period" className="py-3 px-4">November 2026</td>
                      <td data-label="Regimen" className="py-3 px-4">IV Tazact + levofloxacin</td>
                      <td data-label="Context" className="py-3 px-4">Family-reported treatment, not confirmed ongoing. <a className="text-blue-700 underline" href={clinicalSources.lungInfection.href}>Related lung infection reports</a></td>
                      <td data-label="Duration" className="py-3 px-4">7 days (family report)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <h3 className="font-semibold text-slate-900">Documented teclistamab doses</h3>
                <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {teclistamabRecord.documentedDoses.map(dose => (
                    <li key={dose.date} className="rounded-md bg-slate-50 px-3 py-2"><strong className="block">{shortDate(dose.date)}</strong>{dose.mgPerKg} mg/kg ({dose.mg} mg)</li>
                  ))}
                </ul>
                <p>{teclistamabRecord.laterDoses} The current regimen and ongoing use of prior medications are unverified.</p>
                <p>The <a className="text-blue-700 underline" href="/reports/2026-july-pgi-treatment-plans.pdf">handwritten treatment plans</a> list different dose amounts from the <a className="text-blue-700 underline" href={clinicalSources.discharge.href + "#page=3"}>signed discharge schedule, p. 3</a>. The administration history above follows the discharge schedule.</p>
              </div>
            </CardContent>
          </Card>
        </section>

        <section id="markers">
          <Card>
            <CardHeader><h2 className="text-xl font-semibold">Lab results and marrow studies</h2></CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-slate-900">Latest labs · {shortDate(decemberReport.specimenDate)}</h3>
                <p className="text-sm text-slate-600 mt-1">Max Lab collected these samples at {decemberReport.specimenTime} and issued the results at {panelReportedTime(decemberReport)} on the same day. The report covers kidney function, blood counts, CRP and urinalysis.</p>
                <p className="my-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"><strong>Provisional CBC.</strong> The laboratory flagged the white blood cell count as critical. The differential was pending and no ANC was reported. <a className="underline" href={clinicalSources.december.href + "#page=4"}>View page 4</a></p>
                <ResultsTable results={decemberResults} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Latest myeloma panel · {shortDate(latestPanel.specimenDate)} ({latestPanel.status})</h3>
                <p className="text-sm text-slate-600 mt-1 mb-3">The lab collected this sample at {latestPanel.specimenTime} and issued the interim report on {shortDate(latestPanel.reportedDate)} at {panelReportedTime(latestPanel)}. These are dated results, not a current-day assessment. The December labs did not include the pending myeloma tests.</p>
                <ResultsTable results={latestResults} />
                <p className="text-xs text-slate-500 mt-3">Reporting limits (&lt;), uncertain results (?) and pending tests are retained without numeric substitution. These serum results do not establish marrow MRD status or a treatment-response category.</p>
              </div>
              {/* MRD Timeline */}
              <div>
                <h3 className="font-semibold text-slate-900 mb-3">MRD Results Timeline</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="text-left py-2 px-1 sm:px-3 font-medium">Date</th>
                        <th className="text-left py-2 px-1 sm:px-3 font-medium">MRD Result</th>
                        <th className="text-left py-2 px-1 sm:px-3 font-medium">Context</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b"><td className="py-2 px-1 sm:px-3">Dec 2022</td><td className="py-2 px-1 sm:px-3"><Badge className="bg-green-100 text-green-800 hover:bg-green-100">NEGATIVE</Badge></td><td className="py-2 px-1 sm:px-3">Post-DaraVCD induction</td></tr>
                      <tr className="border-b"><td className="py-2 px-1 sm:px-3">Aug 2023</td><td className="py-2 px-1 sm:px-3"><Badge className="bg-green-100 text-green-800 hover:bg-green-100">NEGATIVE</Badge></td><td className="py-2 px-1 sm:px-3">Sustained remission</td></tr>
                      <tr className="border-b"><td className="py-2 px-1 sm:px-3"><a className="text-blue-700 underline" href="/reports/2025-feb-myeloma-panel-mrd.pdf#page=14">18 Feb 2025</a></td><td className="py-2 px-1 sm:px-3"><Badge className="bg-green-100 text-green-800 hover:bg-green-100">Nil</Badge></td><td className="py-2 px-1 sm:px-3">On Dara+Poma maintenance</td></tr>
                      <tr><td className="py-2 px-1 sm:px-3 font-medium"><a className="text-blue-700 underline" href="/reports/bone-marrow-may-2026.pdf#page=2">25 Apr 2026</a></td><td className="py-2 px-1 sm:px-3"><Badge className="whitespace-normal text-center bg-red-100 text-red-800 hover:bg-red-100">POSITIVE 0.0017%</Badge></td><td className="py-2 px-1 sm:px-3">Flow cytometry result dated April 2026</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Bone Marrow Plasma Cells */}
              <div>
                <h3 className="font-semibold text-slate-900 mb-3">Bone Marrow Plasma Cell % Timeline</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="text-left py-2 px-3 font-medium">Date</th>
                        <th className="text-left py-2 px-3 font-medium">Plasma Cells</th>
                        <th className="text-left py-2 px-3 font-medium">Finding</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b"><td className="py-2 px-3">Jun 2022</td><td className="py-2 px-3">Elevated</td><td className="py-2 px-3">MM confirmed (diagnosis)</td></tr>
                      <tr className="border-b"><td className="py-2 px-3">Dec 2022</td><td className="py-2 px-3">Minimal</td><td className="py-2 px-3">MRD negative</td></tr>
                      <tr className="border-b"><td className="py-2 px-3">Feb 2024</td><td className="py-2 px-3">Elevated</td><td className="py-2 px-3">Active infiltration (relapse)</td></tr>
                      <tr className="border-b"><td className="py-2 px-3"><a className="text-blue-700 underline" href="/reports/2025-feb-myeloma-panel-mrd.pdf#page=15">17 Feb 2025</a></td><td className="py-2 px-3">5%</td><td className="py-2 px-3">Normocellular marrow</td></tr>
                      <tr><td className="py-2 px-3 font-medium">Apr 2026</td><td className="py-2 px-3 font-medium">2%</td><td className="py-2 px-3">Residual disease; MRD 0.0017% positive</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section id="concerns">
          <Card>
            <CardHeader><h2 className="text-xl font-semibold">Dated findings and record limits</h2></CardHeader>
            <CardContent>
              <dl className="divide-y divide-slate-200 text-sm">
                <div className="py-3">
                  <dt className="font-semibold">21 December 2026 · Max Lab follow-up</dt>
                  <dd className="text-slate-600 mt-1">The <a href={clinicalSources.december.href + "#page=4"} className="text-blue-700 underline">provisional CBC</a> flags total leukocytes of 2.0 ×10⁹/L as critical. The differential was pending. <a href={clinicalSources.december.href} className="text-blue-700 underline">CRP was 54.4 mg/L</a> (lab interval &lt;5.0). <a href={clinicalSources.december.href + "#page=6"} className="text-blue-700 underline">Creatinine was 1.29 mg/dL</a> with CKD-EPI eGFR 59.57 mL/min/1.73m².</dd>
                </div>
                <div className="py-3"><dt className="font-semibold">2 October 2026: blood counts</dt><dd className="text-slate-600 mt-1">ANC 0.91 ×10⁹/L, total leukocytes 3.00 ×10⁹/L and hemoglobin 12.80 g/dL were below the lab intervals. Platelets were 175 ×10⁹/L (lab interval 150-410). <a href={clinicalSources.october.href + "#page=1"} className="text-blue-700 underline">CBC, pp. 1-2</a></dd></div>
                <div className="py-3"><dt className="font-semibold">2 October 2026: FLC, immunoglobulins and protein studies</dt><dd className="text-slate-600 mt-1">Kappa &lt; 0.56 mg/L and lambda 1.37 mg/L; K/L ratio not calculable per laboratory. IgA &lt;33.0 and IgM &lt;21.0 mg/dL; IgG 890.00 mg/dL. M-spike reported as ? 0.4 g/dL with a suspicious non-discrete band; IFE identifies IgG, Kappa. Low FLC values do not negate the separately reported protein-band finding. <a href={clinicalSources.october.href + "#page=6"} className="text-blue-700 underline">Source, pp. 6-11</a></dd></div>
                <div className="py-3">
                  <dt className="font-semibold">Kidney function from 28 May to 21 December 2026</dt>
                  <dd className="text-slate-600 mt-1">
                    The lab reported eGFR values of 34 on 28 May, 46 on 30 July, 52 on 28 August, 53 on 2 October and 51 on 31 October (mL/min/1.73m²).
                    The <a href={clinicalSources.november.href + "#page=5"} className="text-blue-700 underline">28 November interim panel</a> recorded eGFR 52 and creatinine 1.45 mg/dL.
                    The <a href={clinicalSources.december.href + "#page=6"} className="text-blue-700 underline">21 December report</a> recorded CKD-EPI eGFR 59.57 and creatinine 1.29 mg/dL.
                    Inpatient chemistry reports give creatinine without an eGFR.
                  </dd>
                </div>
                <div className="py-3"><dt className="font-semibold">2 October 2026: other laboratory findings</dt><dd className="text-slate-600 mt-1">Beta-2 microglobulin 8450 ng/mL (609-2366); LDH 294.00 U/L (120-246); calcium 9.35 mg/dL (8.80-10.20). No new disease stage is assigned from beta-2 microglobulin alone. <a href={clinicalSources.october.href + "#page=9"} className="text-blue-700 underline">Beta-2, p. 9</a>; <a href={clinicalSources.october.href + "#page=3"} className="text-blue-700 underline">chemistry, p. 3</a>.</dd></div>
                <div className="py-3"><dt className="font-semibold">31 October 2026: Final panel, reported 3 November</dt><dd className="text-slate-600 mt-1">Hemoglobin 12.20 g/dL, ANC 1.45 ×10⁹/L, total leukocytes 2.90 ×10⁹/L and platelets 119 ×10⁹/L. Kappa 1.02 mg/L, lambda 1.50 mg/L and reported K/L ratio 0.680; M-spike ? 0.2 g/dL, IFE IgG, Kappa. IgG 983.00 mg/dL, IgA &lt;33.0 and IgM &lt;21.0 mg/dL. Beta-2 microglobulin 7281 ng/mL; LDH 359.00 U/L; CRP 42.40 mg/L. <a href={clinicalSources.october31.href} className="text-blue-700 underline">Final report, pp. 1-12</a></dd></div>
                <div className="py-3"><dt className="font-semibold">November 2026: family-reported lung infection</dt><dd className="text-slate-600 mt-1">Family reports detection in November and a 7-day course of IV Tazact + levofloxacin. Exact treatment dates, doses, clinical resolution and current antibiotic use are not established by this family report; no treatment effect is inferred from laboratory trends. <a href={clinicalSources.lungInfection.href} className="text-blue-700 underline">Related investigations and follow-up reports</a></dd></div>
                <div className="py-3"><dt className="font-semibold">28 November 2026: Interim panel, issued 29 November</dt><dd className="text-slate-600 mt-1">Hemoglobin 12.30 g/dL, ANC 1.70 ×10⁹/L, total leukocytes 3.50 ×10⁹/L and platelets 164 ×10⁹/L. IgG 583.00 mg/dL, IgA &lt;33.0 and IgM &lt;21.0 mg/dL. Beta-2 microglobulin 5947 ng/mL; LDH 338.00 U/L; calcium 8.64 mg/dL; albumin 4.31 g/dL. FLC, protein electrophoresis and immunotyping remain pending; no final report date is established. <a href={clinicalSources.november.href} className="text-blue-700 underline">Interim report, pp. 1-8</a></dd></div>
                <div className="py-3">
                  <dt className="font-semibold">Platelet counts from July to December 2026</dt>
                  <dd className="text-slate-600 mt-1">
                    Platelets were 26 ×10⁹/L on <a href={clinicalSources.pgi.href + "#page=34"} className="text-blue-700 underline">1 July</a> and 75 ×10⁹/L on <a href={clinicalSources.pgi.href + "#page=24"} className="text-blue-700 underline">14 July</a>.
                    Later outpatient values were 175 ×10⁹/L on 28 August and 2 October, 119 on 31 October, 164 on 28 November (Interim) and <a href={clinicalSources.december.href + "#page=4"} className="text-blue-700 underline">172 on 21 December (provisional CBC)</a>.
                    No cause or treatment effect is inferred.
                  </dd>
                </div>
                <div className="py-3"><dt className="font-semibold">Electrolytes and medication status are dated, not current</dt><dd className="text-slate-600 mt-1">Potassium was 6.60 meq/L on 31 March 2025, 5.70 meq/L on 27 August 2025, and 4.43 mmol/L on 14 July 2026. On 21 December 2026, <a className="text-blue-700 underline" href={clinicalSources.december.href + "#page=7"}>potassium was 4.71 mmol/L</a>. Current medications and later planned teclistamab administrations are not confirmed by these laboratory records.</dd></div>
              </dl>
            </CardContent>
          </Card>
        </section>

        <section id="charts">
          <Card>
            <CardHeader><h2 className="text-xl font-semibold">Biomarker charts</h2></CardHeader>
            <CardContent className="space-y-8">
              <p className="text-sm text-slate-600">Dated results through <a href={clinicalSources.december.href} className="text-blue-700 underline">{shortDate(decemberReport.specimenDate)}</a>. The latest myeloma specimen is from {shortDate(latestPanel.specimenDate)} ({latestPanel.status} report issued {shortDate(latestPanel.reportedDate)}). Month-only points are retained historical summaries, not verified specimen dates. Points are equally spaced, not a continuous time scale. Reference intervals vary by laboratory.</p>
              <LabChart title="Kappa Free Light Chain (FLC)" unit="mg/L" data={chartSeries("kappa", kappaFLCData)} series={[{ key: "value", label: "Kappa FLC", color: "#ef4444" }]} reference={19.4} />
              <p className="text-sm text-slate-600">2 October: kappa &lt; 0.56 mg/L is a reporting limit and is not plotted as zero or 0.56. <a href={clinicalSources.october.href + "#page=11"} className="text-blue-700 underline">FLC source, p. 11</a></p>
              <p className="text-sm text-slate-600">31 October: kappa 1.02 mg/L. 28 November: FLC is pending in the Interim report; the chart leaves a gap, not zero or a carried-forward result. <a href={clinicalSources.october31.href + "#page=12"} className="text-blue-700 underline">31 October, p. 12</a>; <a href={clinicalSources.november.href + "#page=8"} className="text-blue-700 underline">November pending tests, p. 8</a>.</p>
              <LabChart title="eGFR (Lab-reported)" unit="mL/min/1.73m²" data={chartSeries("egfr", eGFRData)} series={[{ key: "value", label: "eGFR", color: "#3b82f6" }]} reference={60} />
              <LabChart title="Immunoglobulin Levels" unit="mg/dL" data={immunoglobulinChartData} series={[{ key: "IgG", label: "IgG", color: "#8b5cf6" }, { key: "IgA", label: "IgA", color: "#06b6d4" }, { key: "IgM", label: "IgM", color: "#f97316" }]} />
              <div className="overflow-x-auto">
                <table className="w-full text-sm max-sm:text-[13px] max-sm:[&_th]:p-1 max-sm:[&_td]:p-1">
                  <caption className="text-left text-sm text-slate-600 mb-2">Immunoglobulin results from dated panels (mg/dL). Below-limit results are omitted from numeric lines.</caption>
                  <thead><tr className="bg-slate-100"><th className="text-left p-2">Specimen</th>{["IgG", "IgA", "IgM"].map(key => <th key={key} className="text-left p-2">{key}</th>)}</tr></thead>
                  <tbody>{panelDates.map(panel => <tr className="border-b" key={panel.sourceId}><th className="text-left p-2 font-medium">{shortDate(panel.specimenDate)}{panel.status === "Interim" && " (Interim)"}</th>{(["IgG", "IgA", "IgM"] as const).map(key => { const result = panelResults.find(row => row.sourceId === panel.sourceId && row.analyte === key)!; return <td className="p-2" key={key}><a className="text-blue-700 underline" href={resultHref(result)}>{result.raw}</a></td> })}</tr>)}</tbody>
                </table>
              </div>
              <LabChart title="Hemoglobin Trend" unit="g/dL" data={chartSeries("hemoglobin", hemoglobinData)} series={[{ key: "value", label: "Hemoglobin", color: "#ec4899" }]} reference={13} />
              <LabChart title="Absolute Neutrophil Count (ANC)" unit="×10⁹/L" data={chartSeries("anc", ancData)} series={[{ key: "value", label: "ANC", color: "#ea580c" }]} reference={2} />
              <p className="text-xs text-slate-500">PGI dates are requisition dates. ANC is blank on 27 June and 11 July 2026. The <a href={clinicalSources.december.href + "#page=4"} className="text-blue-700 underline">21 December provisional CBC</a> has a pending differential and no ANC.</p>
              <LabChart title="Platelet Count Trend" unit="×10⁹/L" data={chartSeries("platelets", plateletData)} series={[{ key: "value", label: "Platelets", color: "#a855f7" }]} reference={150} />
              <p className="text-xs text-slate-500">Counts reported as thou/mm³ are numerically equivalent to ×10⁹/L. Older platelet results in lacs/mm³ are multiplied by 100 for chart units; original units remain in the source records.</p>
            </CardContent>
          </Card>
        </section>

      </HistoryView>
      <footer className="record-footer history-width">
        <p>Records through {shortDate(decemberReport.reportedDate)}. {latestPanel.status} myeloma report issued {shortDate(latestPanel.reportedDate)}. Latest final panel reported {shortDate(latestFinalPanel.reportedDate)}.</p>
        <p>Current medications and the full allergy list remain unverified.</p>
      </footer>
    </div>
  )
}

function displayUnit(unit: string) {
  if (unit === "10~9/L") return "×10⁹/L"
  if (unit === "mL/min/1.73m2") return "mL/min/1.73m²"
  return unit
}

function ResultsTable({ results }: { results: ClinicalResult[] }) {
  return (
    <table className="w-full table-fixed text-sm sm:table-auto">
      <thead><tr className="bg-slate-100">
        <th scope="col" className="w-1/3 text-left py-2 px-1 font-medium sm:w-auto sm:px-3">Marker</th>
        <th scope="col" className="text-left py-2 px-1 font-medium sm:px-3">Reported result</th>
        <th scope="col" className="hidden text-left py-2 px-3 font-medium sm:table-cell">Reference interval</th>
        <th scope="col" className="w-14 text-left py-2 px-1 font-medium sm:w-auto sm:px-3">Source</th>
      </tr></thead>
      <tbody>{results.map(result => (
        <tr key={result.analyte} className="border-b">
          <th scope="row" className="text-left align-top break-words py-2 px-1 font-medium sm:px-3">{clinicalLabels[result.analyte]}</th>
          <td className="py-2 px-1 max-w-xs sm:px-3">
            {result.raw} {displayUnit(result.unit)}
            {result.reference && <span className="block text-xs text-slate-500 sm:hidden">Ref. {result.reference}</span>}
            {result.note && <p className="text-xs text-slate-600 mt-1">{result.note}</p>}
          </td>
          <td className="hidden py-2 px-3 sm:table-cell">{result.reference ?? "Not stated"}</td>
          <td className="sm:px-3">
            <a className="block py-2 px-1 text-blue-700 underline whitespace-nowrap sm:px-0" href={resultHref(result)} aria-label={clinicalLabels[result.analyte] + " source page " + result.publishedPage}>p. {result.publishedPage}</a>
          </td>
        </tr>
      ))}</tbody>
    </table>
  )
}

// Timeline Event Component
function TimelineEvent({
  yearAnchor,
  date,
  title, 
  color, 
  children 
}: { 
  yearAnchor?: number
  date: string
  title: string
  color: "red" | "green" | "blue" | "yellow" | "orange" | "purple"
  children: React.ReactNode 
}) {
  const colorClasses = {
    red: "bg-red-500",
    green: "bg-green-500",
    blue: "bg-blue-500",
    yellow: "bg-yellow-500",
    orange: "bg-orange-500",
    purple: "bg-purple-500",
  }

  return (
    <div className="relative scroll-mt-20 pl-7 pb-5 sm:pl-10" id={yearAnchor ? "year-" + yearAnchor : undefined} tabIndex={yearAnchor ? -1 : undefined}>
      <div className={`absolute left-2.5 w-3 h-3 rounded-full ${colorClasses[color]} ring-4 ring-white`} />
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge variant="outline" className="text-xs font-mono">{date}</Badge>
          <h3 className="font-semibold text-slate-900">{title}</h3>
        </div>
        {children}
      </div>
    </div>
  )
}


type ChartRow = { date: string; value?: number | null; IgG?: number | null; IgA?: number | null; IgM?: number | null; result?: ClinicalResult; legacy?: boolean; results?: ClinicalResult[] }
const immunoglobulinChartData: ChartRow[] = [
  ...immunoglobulinData.map(row => ({ ...row, sortKey: legacySortKey(row.date), legacy: true, IgM: historicalIgChartValue(row.date, "IgM", row.IgM), IgA: historicalIgChartValue(row.date, "IgA", row.IgA) })),
  ...panelDates.map(panel => {
    const rows = panelResults.filter(result => result.sourceId === panel.sourceId && ["IgG", "IgA", "IgM"].includes(result.analyte))
    return { date: shortDate(panel.specimenDate), sortKey: panel.specimenDate, results: rows, ...Object.fromEntries(rows.map(result => [result.analyte, chartValue(result)])) }
  }),
].sort((a, b) => a.sortKey.localeCompare(b.sortKey))

function ClinicalTooltip({ active, payload, label }: TooltipProps<number, string>) {
  const row = payload?.[0]?.payload as ChartRow | undefined
  if (!active || !row) return null
  const rows = row.result ? [row.result] : row.results
  const panel = panelDates.find(panel => panel.sourceId === rows?.[0]?.sourceId)
  return <div className="max-w-[260px] rounded border border-slate-200 bg-white p-3 text-xs shadow-md">
    <p className="font-semibold">{label}</p>
    {panel && <p className="text-slate-500">{panel.status} report</p>}
    {row.result?.sourceId === "december" && row.result.publishedPage === 4 && <p className="text-slate-600">Provisional CBC · differential pending</p>}
    {rows ? rows.map(result => <p key={result.analyte} className="mt-1">{clinicalLabels[result.analyte]}: {result.raw} {displayUnit(result.unit)}<br /><span className="text-slate-500">{result.dateBasis === "requisition" ? "Requisition" : "Specimen"}: {result.date}; source p. {result.publishedPage}{result.reportedDate ? "; reported " + result.reportedDate : ""}{result.reportedTime && " " + result.reportedTime}</span></p>) : <><p className="text-slate-500">Historical month-level summary</p>{payload?.map(item => {
      const limit = historicalIgLimits.find(result => result.legacyLabel === row.date && result.analyte === item.dataKey)
      return <p key={String(item.dataKey)} className="mt-1">{item.name}: {limit ? limit.raw + " mg/dL" : item.value ?? "Not reported"}{limit && <><br /><span className="text-slate-500">Specimen: {limit.specimenDate}; source p. {limit.page}; reported {limit.reportedDate}</span></>}</p>
    })}</>}
  </div>
}

function LabChart({ title, unit, data, series, reference }: { title: string; unit: string; data: ChartRow[]; series: { key: string; label: string; color: string }[]; reference?: number }) {
  return <div className="min-w-0" role="figure" aria-label={title + " in " + unit}>
    <h3 className="font-semibold text-slate-900 mb-1">{title}</h3>
    <p className="text-xs text-slate-500 mb-3">{unit}{reference !== undefined ? " | Reference line: " + reference : ""}</p>
    <div className="h-80 min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="date" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={82} minTickGap={20} interval="preserveStartEnd" />
          <YAxis tick={{ fontSize: 11 }} width={46} domain={[0, "auto"]} />
          <Tooltip content={<ClinicalTooltip />} filterNull={false} />
          {series.length > 1 && <Legend />}
          {reference !== undefined && <ReferenceLine y={reference} stroke="#16a34a" strokeDasharray="5 5" />}
          {series.map(item => <Line key={item.key} type="linear" dataKey={item.key} name={item.label} stroke={item.color} strokeWidth={2} dot={{ r: 3 }} connectNulls={false} isAnimationActive={false} />)}
        </LineChart>
      </ResponsiveContainer>
    </div>
  </div>
}
