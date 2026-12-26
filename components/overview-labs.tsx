import { decemberResults, panelResults, resultHref, shortDate, type Analyte, type ClinicalResult } from "@/lib/clinical-data"

const tests: [Analyte, string][] = [
  ["tlc", "WBC"], ["anc", "ANC"], ["hemoglobin", "Hemoglobin"], ["platelets", "Platelets"],
  ["crp", "CRP"], ["creatinine", "Creatinine"], ["egfr", "eGFR (CKD-EPI)"],
  ["sodium", "Sodium"], ["potassium", "Potassium"], ["calcium", "Calcium"],
]

// Compare these two specimens only. A missing result must not pull in a different date.
const novemberResults = panelResults.filter(result => result.sourceId === "november")

function displayUnit(unit: string) {
  // A thousand cells per mm³ is 10⁹ cells per liter.
  if (unit === "thou/mm3" || unit === "10~9/L") return "×10⁹/L"
  if (unit === "g/dl") return "g/dL"
  if (unit === "mL/min/1.73m2") return "mL/min/1.73 m²"
  return unit
}

function flagFor({ value, reference, note }: ClinicalResult) {
  if (value === null || !reference) return
  const range = reference.match(/^([\d.]+)\s*-\s*([\d.]+)$/)
  if (range && value < Number(range[1])) return note?.includes("critical (C)") ? "Critical" : "Low"
  if (range && value > Number(range[2])) return "High"
  const upper = reference.match(/^<\s*([\d.]+)$/)
  if (upper && value >= Number(upper[1])) return "High"
}

function LabValue({ result, label, current = false }: { result?: ClinicalResult; label: string; current?: boolean }) {
  if (!result) return <><span aria-hidden="true">—</span><span className="sr-only">Not in this report</span></>
  const flag = current && flagFor(result)
  const description = [label, result.raw, displayUnit(result.unit), flag, result.note].filter(Boolean).join(" ")
  return (
    <a
      href={resultHref(result)}
      aria-label={`${shortDate(result.date)}, ${description.replace(/\.$/, "")}. View source page ${result.publishedPage}`}
      className="inline-block py-1 print:py-0"
    >
      {flag && <span className="block text-xs font-semibold text-[#9b3029] sm:mr-2 sm:inline print:mr-1 print:inline print:text-[8pt]">{flag}</span>}
      <span className="underline decoration-current/35 underline-offset-4 hover:decoration-current print:no-underline">{result.raw}</span>
    </a>
  )
}

export function OverviewLabs() {
  const latest = shortDate(decemberResults[0].date)
  const prior = shortDate(novemberResults[0].date)
  return (
    <table className="w-full table-fixed text-left text-sm tabular-nums text-slate-800 print:text-[9pt] print:leading-tight">
      <caption className="sr-only">
        Selected results from {latest} (provisional CBC, differential pending) and {prior} (interim panel).
        Flags and reference ranges apply to {latest} only.
      </caption>
      <thead className="border-y border-slate-200 bg-slate-50 text-slate-600">
        <tr className="[&>th]:py-2 [&>th]:font-medium print:[&>th]:py-1">
          <th scope="col" className="pl-3 sm:pl-4 print:pl-1">Test</th>
          <th scope="col" className="w-[32%] text-right text-slate-900 sm:w-[25%] print:w-[27%]">{latest.slice(0, -5)}</th>
          <th scope="col" className="w-[24%] pr-3 text-right sm:w-[15%] sm:pr-0 print:w-[15%] print:pr-0">{prior.slice(0, -5)}</th>
          <th scope="col" className="hidden w-[24%] pr-4 text-right sm:table-cell print:table-cell print:pr-1">Reference</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {tests.map(([key, label]) => {
          const result = decemberResults.find(row => row.analyte === key)!
          const previous = novemberResults.find(row => row.analyte === key)
          const unit = displayUnit(result.unit || previous?.unit || "")
          const reference = result.reference?.replace(/\s*-\s*/, "–")
          return (
            <tr key={key} className="hover:bg-slate-50">
              <th scope="row" className="py-1.5 pl-3 font-medium sm:pl-4 print:py-1 print:pl-1">
                {label} <span className="inline-block text-xs font-normal text-slate-600 print:text-[8pt]">{unit}</span>
                {reference && <span className="block text-xs font-normal text-slate-600 sm:hidden print:hidden">Ref. {reference}</span>}
              </th>
              <td className="py-1.5 text-right font-semibold text-[#006b69] print:py-1">
                <LabValue result={result} label={label} current />
              </td>
              <td className="pr-3 text-right text-slate-600 sm:pr-0 print:pr-0">
                <LabValue result={previous} label={label} />
              </td>
              <td className="hidden pr-4 text-right text-slate-600 sm:table-cell print:table-cell print:pr-1">
                {reference ?? <><span aria-hidden="true">—</span><span className="sr-only">No reference given</span></>}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
