// Transcribed from primary reports. Dates are ISO calendar dates, never inferred from filenames.
export type Analyte = "kappa" | "lambda" | "ratio" | "IgG" | "IgA" | "IgM" | "hemoglobin" | "anc" | "platelets" | "egfr" | "creatinine" | "tlc" | "calcium" | "albumin" | "ldh" | "beta2" | "mSpike" | "ife" | "potassium" | "phosphorus" | "uacr" | "crp"
  | "urea" | "sodium" | "chloride" | "bicarbonate" | "urineProtein" | "pt" | "inr"
export type ClinicalSource = { file: string; href: string; pageOffset?: number; singlePhysicalPage?: boolean }
const importedFolder = "iPhone Downloads/01 Medical/Vipin Garg/"
export const clinicalSources = {
  june2024: { file: importedFolder + "2024-06-06 - Kidney function with calcium and uric acid - Max Lab Dhakoli.pdf", href: "/reports/2024-june-06-kidney-function.pdf" },
  july2024: { file: importedFolder + "2024-07-19 - Myeloma monitoring and kidney panel (interim) - Dr Lal PathLabs - Issued 2024-07-20.pdf", href: "/reports/2024-july-19-myeloma-interim.pdf" },
  august2024: { file: importedFolder + "2024-08-20 - Wellwise Advanced blood and urine profile - Max Lab.pdf", href: "/reports/2024-august-20-wellwise.pdf" },
  september3: { file: importedFolder + "2024-09-03 to 2024-09-07 - CBC, admission and chest CT - Max Lab and Synergy Hospital.pdf", href: "/reports/2024-september-03-cbc.pdf" },
  medantaSpep: { file: importedFolder + "2024-09-12 to 2024-09-13 - Serum protein electrophoresis and immunofixation - Medanta.pdf", href: "/reports/2024-september-12-medanta-spep-ife.pdf" },
  septemberMax: { file: importedFolder + "2024-09-26 to 2024-09-30 - CBC, kidney function and PT-INR - Max Hospital and Max Lab.pdf", href: "/reports/2024-september-26-30-max-labs.pdf" },
  october2024: { file: importedFolder + "2024-10-07 - Kidney function and CBC - Dr Lal PathLabs.pdf", href: "/reports/2024-october-07-kidney-cbc.pdf" },
  mayPanel2025: { file: importedFolder + "2025-05-21 - Myeloma monitoring (final) - Dr Lal PathLabs - Issued 2025-05-24.pdf", href: "/reports/2025-may-21-myeloma-final.pdf" },
  july2025: { file: importedFolder + "2025-07-23 - Kidney function and CBC - Max Lab.pdf", href: "/reports/2025-july-23-kidney-cbc.pdf" },
  december: { file: importedFolder + "2026-12-21 - Kidney function, CBC, CRP and urinalysis - Max Lab.pdf", href: "/reports/2026-december-21-max-labs.pdf" },
  may: { file: "vipan garg myeloma report May 2026.pdf", href: "/reports/2026-may-myeloma-final-report.pdf" },
  july: { file: "444713279_Report_F_SL_2026-08-01T160203_report.pdf", href: "/reports/2026-july-myeloma-final-report.pdf", singlePhysicalPage: true },
  august: { file: "349fb33c-0c27-41f1-9c49-233ef8e8ff3a.pdf", href: "/reports/2026-august-myeloma-final-report.pdf" },
  october: { file: "2026-october-myeloma-final-report.pdf", href: "/reports/2026-october-myeloma-final-report.pdf" },
  october31: { file: "myeloma-review-30oct-2026.pdf", href: "/reports/2026-october-31-myeloma-final-report.pdf" },
  november: { file: "myelomareview-nov29-2026.pdf", href: "/reports/2026-november-28-myeloma-interim-report.pdf" },
  lungInfection: { file: "nov-2026-lung-infection-reports.pdf", href: "/reports/2026-november-lung-infection-reports.pdf" },
  pgi: { file: "PGI Reports_merged.pdf", href: "/reports/2026-june-pgi-reports.pdf", pageOffset: -30 },
  discharge: { file: "discharge-summary_organized.pdf", href: "/reports/2026-july-pgi-discharge-original.pdf" },
  dec2024: { file: "Papa EHR/Mr Vipin Kumar Garg (1).pdf", href: "/reports/2024-december-23-nephrology-labs.pdf" },
  jan2025: { file: "Papa EHR/Mr Vipin Kumar Garg (2).pdf", href: "/reports/2025-january-23-nephrology-labs.pdf" },
  mar2025: { file: "Papa EHR/WhatsApp Document.pdf", href: "/reports/2025-march-03-max-labs.pdf" },
  mar31: { file: "Papa EHR/Vipin Kumar Garg (1).pdf", href: "/reports/2025-march-31-nephrology-labs.pdf" },
  apr8: { file: "Papa EHR/Mr. Vipin Kumar Garg.pdf", href: "/reports/2025-april-08-renal-labs.pdf" },
  apr29: { file: "Papa EHR/Mr. Vipin Kumar Garg (1).pdf", href: "/reports/2025-april-29-max-labs.pdf" },
  may2025: { file: "Reading & Research/WhatsApp Report May 21 2025.pdf", href: "/reports/2025-may-21-kidney-function.pdf" },
  aug2025: { file: "IBKR Papa Account/Mr VIPIN KUMAR GARG.pdf", href: "/reports/2025-august-27-kidney-urine-screening.pdf" },
} satisfies Record<string, ClinicalSource>

type SourceId = keyof typeof clinicalSources
export type ClinicalResult = {
  analyte: Analyte; raw: string; unit: string; reference?: string; value: number | null;
  qualifier: "exact" | "<" | "uncertain" | "not-reported" | "pending" | "text";
  date: string; dateBasis: "specimen" | "requisition"; specimenDate: string | null;
  specimenTime?: string; reportedTime?: string;
  reportedDate: string | null; sourceId: SourceId; sourcePage: number; publishedPage: number;
  sourcePhysicalPage: number; note?: string;
}
type Row = [Analyte, string, string, number, string?, string?]

// Never parseFloat a censored/uncertain result: a reporting limit is not a measurement.
export function exactValue(raw: string): number | null {
  return /^\d+(?:\.\d+)?$/.test(raw.trim()) ? Number(raw) : null
}
function resultQualifier(raw: string): ClinicalResult["qualifier"] {
  if (raw.trim().startsWith("<")) return "<"
  if (raw.startsWith("?")) return "uncertain"
  if (raw === "-" || raw === "Not reported") return "not-reported"
  if (raw === "Pending") return "pending"
  return exactValue(raw) === null ? "text" : "exact"
}
type Timing = {
  dateBasis?: ClinicalResult["dateBasis"]; specimenTime?: string; reportedTime?: string | null;
  reportedTimesByPage?: Readonly<Record<number, string>>;
}
function results(sourceId: SourceId, date: string, reportedDate: string | null, rows: Row[], timing?: Timing): ClinicalResult[] {
  const source: ClinicalSource = clinicalSources[sourceId]
  const { dateBasis = "specimen", specimenTime, reportedTime, reportedTimesByPage }: Timing =
    timing ?? panelDates.find(panel => panel.sourceId === sourceId) ?? {}
  return rows.map(([analyte, raw, unit, sourcePage, reference, note]) => ({
    analyte, raw, unit, reference, note, value: exactValue(raw), date, reportedDate, dateBasis,
    specimenTime, reportedTime: reportedTimesByPage?.[sourcePage] ?? reportedTime ?? undefined,
    specimenDate: dateBasis === "specimen" ? date : null, sourceId, sourcePage,
    sourcePhysicalPage: source.singlePhysicalPage ? 1 : sourcePage,
    publishedPage: sourcePage + (source.pageOffset ?? 0),
    qualifier: resultQualifier(raw),
  }))
}

export type PanelDate = {
  sourceId: SourceId; specimenDate: string; specimenTime: string; reportedDate: string;
  reportedTime: string | null; reportedTimesByPage?: Readonly<Record<number, string>>; status: "Final" | "Interim";
}
export const panelDates: readonly PanelDate[] = [
  {
    sourceId: "july2024", specimenDate: "2024-07-19", specimenTime: "09:08:00", reportedDate: "2024-07-20", reportedTime: null, status: "Interim",
    reportedTimesByPage: {
      1: "13:00:57", 2: "13:00:57", 3: "13:01:04", 4: "13:01:04", 5: "13:01:09", 6: "13:01:09",
      7: "13:01:14", 8: "13:01:14", 9: "13:01:19", 10: "13:01:19", 11: "13:01:25", 12: "13:01:25",
      13: "13:01:30", 14: "13:01:36", 15: "13:01:36",
    },
  },
  { sourceId: "mayPanel2025", specimenDate: "2025-05-21", specimenTime: "09:21:00", reportedDate: "2025-05-24", reportedTime: "15:42:34", status: "Final" },
  { sourceId: "may", specimenDate: "2026-05-28", specimenTime: "09:18:00", reportedDate: "2026-05-30", reportedTime: "15:17:21", status: "Final" },
  { sourceId: "july", specimenDate: "2026-07-30", specimenTime: "09:02:00", reportedDate: "2026-08-01", reportedTime: "16:00:59", status: "Final" },
  { sourceId: "august", specimenDate: "2026-08-28", specimenTime: "07:49:00", reportedDate: "2026-08-31", reportedTime: "13:06:35", status: "Final" },
  { sourceId: "october", specimenDate: "2026-10-02", specimenTime: "09:01:00", reportedDate: "2026-10-05", reportedTime: "12:33:39", status: "Final" },
  { sourceId: "october31", specimenDate: "2026-10-31", specimenTime: "08:23:00", reportedDate: "2026-11-03", reportedTime: "16:05:49", status: "Final" },
  { sourceId: "november", specimenDate: "2026-11-28", specimenTime: "15:47:00", reportedDate: "2026-11-29", reportedTime: null, status: "Interim", reportedTimesByPage: { 1: "09:57:31", 2: "09:57:31", 3: "09:57:37", 4: "09:57:40", 5: "09:57:43", 6: "09:57:49", 7: "09:57:49", 8: "09:57:49" } },
]
export const latestPanel = panelDates[panelDates.length - 1]
export const latestFinalPanel = [...panelDates].reverse().find(panel => panel.status === "Final")!
export function panelReportedTime(panel: Timing) {
  const times = [...new Set(Object.values(panel.reportedTimesByPage ?? {}))].sort()
  return panel.reportedTime ?? (times.length ? `${times[0]}-${times[times.length - 1]} (varies by page)` : "Not stated")
}

export const panelResults: ClinicalResult[] = [
  ...results("july2024", "2024-07-19", "2024-07-20", [
    ["mSpike", "Not Seen", "g/dL", 1], ["beta2", "5192", "ng/mL", 3, "609.00 - 2366.00"],
    ["IgG", "467.00", "mg/dL", 3, "650.00 - 1600.00"], ["IgM", "<21.0", "mg/dL", 4, "50.00 - 300.00"], ["IgA", "37.40", "mg/dL", 4, "40.00 - 350.00"],
    ["kappa", "18.66", "mg/L", 5, "3.30 - 19.40"], ["lambda", "17.14", "mg/L", 5, "5.71 - 26.30"], ["ratio", "1.089", "", 5, "0.26 - 1.65"],
    ["albumin", "4.20", "g/dL", 7, "3.20 - 4.60"], ["ldh", "194.00", "U/L", 8, "120 - 246"],
    ["hemoglobin", "11.10", "g/dL", 9, "13.00 - 17.00"], ["tlc", "3.70", "thou/mm3", 9, "4.00 - 10.00"],
    ["anc", "1.81", "thou/mm3", 9, "2.00 - 7.00"], ["platelets", "164", "thou/mm3", 10, "150.00 - 410.00"],
    ["creatinine", "1.10", "mg/dL", 11, "0.70 - 1.30"], ["egfr", "73", "mL/min/1.73m2", 11, ">59", "Lab-reported CKD-EPI 2021"],
    ["urea", "20.80", "mg/dL", 11, "17.00 - 49.00"], ["calcium", "9.00", "mg/dL", 11, "8.80 - 10.20"], ["phosphorus", "3.00", "mg/dL", 11, "2.30 - 3.70"],
    ["sodium", "137.00", "mEq/L", 11, "136.00 - 145.00"], ["potassium", "5.15", "mEq/L", 11, "3.50 - 5.10"], ["chloride", "108.00", "mEq/L", 11, "98.00 - 107.00"],
    ["ife", "Pending", "", 15, undefined, "Result/s to follow: IMMUNOTYPING, SERUM"],
  ]),
  ...results("mayPanel2025", "2025-05-21", "2025-05-24", [
    ["albumin", "4.56", "g/dL", 1, "3.20 - 4.60"], ["creatinine", "1.84", "mg/dL", 1, "0.70 - 1.30"],
    ["egfr", "39", "mL/min/1.73m2", 1, ">59", "Lab-reported CKD-EPI 2021"],
    ["calcium", "9.50", "mg/dL", 1, "8.80 - 10.20"], ["ldh", "171.00", "U/L", 1, "120 - 246"], ["urea", "37.30", "mg/dL", 2, "17.00 - 49.00"],
    ["hemoglobin", "10.60", "g/dL", 3, "13.00 - 17.00"], ["tlc", "3.90", "thou/mm3", 3, "4.00 - 10.00"],
    ["anc", "1.63", "thou/mm3", 3, "2.00 - 7.00"], ["platelets", "102", "thou/mm3", 4, "150.00 - 410.00"],
    ["mSpike", "? 0.2", "g/dL", 5], ["ife", "IgG Kappa and its (?) isomer as IgG Kappa", "", 7], ["beta2", "6832", "ng/mL", 8, "609.00 - 2366.00"],
    ["IgG", "656.00", "mg/dL", 9, "650.00 - 1600.00"], ["IgM", "28.40", "mg/dL", 9, "50.00 - 300.00"], ["IgA", "36.60", "mg/dL", 9, "40.00 - 350.00"],
    ["kappa", "48.70", "mg/L", 10, "3.30 - 19.40"], ["lambda", "19.25", "mg/L", 10, "5.71 - 26.30"], ["ratio", "2.530", "", 10, "0.26 - 1.65"],
  ]),
  ...results("may", "2026-05-28", "2026-05-30", [
    ["hemoglobin", "11.60", "g/dL", 1, "13.00 - 17.00"], ["anc", "3.51", "thou/mm3", 1, "2.00 - 7.00"],
    ["tlc", "5.10", "thou/mm3", 1, "4.00 - 10.00"], ["platelets", "110", "thou/mm3", 2, "150.00 - 410.00"],
    ["albumin", "4.30", "g/dL", 3, "3.20 - 4.60"], ["calcium", "9.70", "mg/dL", 3, "8.80 - 10.20"], ["ldh", "151.00", "U/L", 3, "120 - 246"],
    ["creatinine", "2.08", "mg/dL", 5, "0.70 - 1.30"], ["egfr", "34", "mL/min/1.73m2", 5, ">59", "Lab-reported CKD-EPI 2021"],
    ["mSpike", "0.30", "g/dL", 6], ["ife", "IgG Kappa and its (?) isomer as IgG Kappa", "", 8], ["beta2", "7669", "ng/mL", 9, "609.00 - 2366.00"],
    ["IgG", "748.00", "mg/dL", 10, "650.00 - 1600.00"], ["IgM", "<21.0", "mg/dL", 10, "50.00 - 300.00"], ["IgA", "93.90", "mg/dL", 10, "40.00 - 350.00"],
    ["kappa", "130.32", "mg/L", 11, "3.30 - 19.40"], ["lambda", "22.81", "mg/L", 11, "5.71 - 26.30"], ["ratio", "5.713", "", 11, "0.26 - 1.65"],
  ]),
  ...results("july", "2026-07-30", "2026-08-01", [
    ["hemoglobin", "12.70", "g/dL", 1, "13.00 - 17.00"], ["anc", "5.10", "thou/mm3", 1, "2.00 - 7.00"],
    ["tlc", "7.10", "thou/mm3", 1, "4.00 - 10.00"], ["platelets", "107", "thou/mm3", 2, "150.00 - 410.00"],
    ["albumin", "4.58", "g/dL", 3, "3.20 - 4.60"], ["calcium", "9.13", "mg/dL", 3, "8.80 - 10.20"], ["ldh", "243.00", "U/L", 3, "120 - 246"],
    ["creatinine", "1.60", "mg/dL", 5, "0.70 - 1.30"], ["egfr", "46", "mL/min/1.73m2", 5, ">59", "Lab-reported CKD-EPI 2021"],
    ["mSpike", "0.50", "g/dL", 6], ["ife", "IgG, Kappa", "", 8], ["beta2", "8708", "ng/mL", 9, "609.00 - 2366.00"],
    ["IgG", "826.00", "mg/dL", 9, "650.00 - 1600.00"], ["IgM", "<21.0", "mg/dL", 9, "50.00 - 300.00"], ["IgA", "<33.0", "mg/dL", 10, "40.00 - 350.00"],
    ["kappa", "120.39", "mg/L", 11, "3.30 - 19.40"], ["lambda", "1.35", "mg/L", 11, "5.71 - 26.30"], ["ratio", "89.178", "", 11, "0.26 - 1.65"],
  ]),
  ...results("august", "2026-08-28", "2026-08-31", [
    ["mSpike", "0.60", "g/dL", 1], ["ife", "IgG, Kappa", "", 3], ["beta2", "9933", "ng/mL", 4, "609.00 - 2366.00"],
    ["kappa", "1.27", "mg/L", 5, "3.30 - 19.40"], ["lambda", "< 1.32", "mg/L", 5, "5.71 - 26.30"],
    ["ratio", "Kappa lambda ratio cannot be calculated as the value of lambda is < 1.32.", "", 5],
    ["hemoglobin", "12.30", "g/dL", 7, "13.00 - 17.00"], ["anc", "1.70", "thou/mm3", 7, "2.00 - 7.00"],
    ["tlc", "3.36", "thou/mm3", 7, "4.00 - 10.00"], ["platelets", "175", "thou/mm3", 8, "150.00 - 410.00"],
    ["albumin", "4.33", "g/dL", 9, "3.20 - 4.60"], ["calcium", "8.72", "mg/dL", 9, "8.80 - 10.20"],
    ["creatinine", "1.44", "mg/dL", 11, "0.67 - 1.17"], ["egfr", "52", "mL/min/1.73m2", 11, ">59", "Lab-reported CKD-EPI 2021"],
    ["IgG", "986.00", "mg/dL", 12, "650.00 - 1600.00"], ["IgM", "<8.0", "mg/dL", 12, "50.00 - 300.00"], ["IgA", "<15.0", "mg/dL", 12, "40.00 - 350.00"],
    ["ldh", "317.00", "U/L", 13, "120 - 246"],
  ]),
  ...results("october", "2026-10-02", "2026-10-05", [
    ["hemoglobin", "12.80", "g/dL", 1, "13.00 - 17.00"], ["anc", "0.91", "thou/mm3", 1, "2.00 - 7.00"],
    ["tlc", "3.00", "thou/mm3", 1, "4.00 - 10.00"], ["platelets", "175", "thou/mm3", 2, "150.00 - 410.00"],
    ["albumin", "4.73", "g/dL", 3, "3.20 - 4.60"], ["calcium", "9.35", "mg/dL", 3, "8.80 - 10.20"], ["ldh", "294.00", "U/L", 3, "120 - 246"],
    ["creatinine", "1.43", "mg/dL", 5, "0.70 - 1.30"], ["egfr", "53", "mL/min/1.73m2", 5, ">59", "Lab-reported CKD-EPI 2021"],
    ["mSpike", "? 0.4", "g/dL", 6, undefined, "Suspicious non-discrete protein band in gamma globulin region, possibly Monoclonal gammopathy (p7)."],
    ["ife", "IgG, Kappa", "", 8], ["beta2", "8450", "ng/mL", 9, "609.00 - 2366.00"],
    ["IgG", "890.00", "mg/dL", 9, "650.00 - 1600.00"], ["IgM", "<21.0", "mg/dL", 9, "50.00 - 300.00"], ["IgA", "<33.0", "mg/dL", 10, "40.00 - 350.00"],
    ["kappa", "< 0.56", "mg/L", 11, "3.30 - 19.40"], ["lambda", "1.37", "mg/L", 11, "5.71 - 26.30"],
    ["ratio", "Kappa lambda ratio cannot be calculated as the value of Kappa is < 0.56.", "", 11],
  ]),
  ...results("october31", "2026-10-31", "2026-11-03", [
    ["hemoglobin", "12.20", "g/dL", 1, "13.00 - 17.00"], ["anc", "1.45", "thou/mm3", 1, "2.00 - 7.00"],
    ["tlc", "2.90", "thou/mm3", 1, "4.00 - 10.00"], ["platelets", "119", "thou/mm3", 2, "150.00 - 410.00"],
    ["albumin", "4.37", "g/dL", 3, "3.20 - 4.60"], ["calcium", "9.06", "mg/dL", 3, "8.80 - 10.20"], ["ldh", "359.00", "U/L", 3, "120 - 246", "Result Rechecked, Please Correlate Clinically"],
    ["creatinine", "1.48", "mg/dL", 5, "0.70 - 1.30"], ["egfr", "51", "mL/min/1.73m2", 5, ">59", "Lab-reported CKD-EPI 2021"],
    ["crp", "42.40", "mg/L", 6, "<3.30", "Result Rechecked, Please Correlate Clinically."],
    ["mSpike", "? 0.2", "g/dL", 7, undefined, "Suspicious non-discrete protein band in gamma globulin region, possibly Monoclonal gammopathy (p8)."],
    ["ife", "IgG, Kappa", "", 9], ["beta2", "7281", "ng/mL", 10, "609.00 - 2366.00"],
    ["IgG", "983.00", "mg/dL", 10, "650.00 - 1600.00"], ["IgM", "<21.0", "mg/dL", 10, "50.00 - 300.00"], ["IgA", "<33.0", "mg/dL", 11, "40.00 - 350.00"],
    ["kappa", "1.02", "mg/L", 12, "3.30 - 19.40"], ["lambda", "1.50", "mg/L", 12, "5.71 - 26.30"], ["ratio", "0.680", "", 12, "0.26 - 1.65"],
  ]),
  ...results("november", "2026-11-28", "2026-11-29", [
    ["hemoglobin", "12.30", "g/dL", 1, "13.00 - 17.00"], ["anc", "1.70", "thou/mm3", 1, "2.00 - 7.00"],
    ["tlc", "3.50", "thou/mm3", 1, "4.00 - 10.00"], ["platelets", "164", "thou/mm3", 2, "150.00 - 410.00"],
    ["albumin", "4.31", "g/dL", 3, "3.20 - 4.60"], ["calcium", "8.64", "mg/dL", 3, "8.80 - 10.20"], ["ldh", "338.00", "U/L", 3, "120 - 246"],
    ["creatinine", "1.45", "mg/dL", 5, "0.70 - 1.30"], ["egfr", "52", "mL/min/1.73m2", 5, ">59", "Lab-reported CKD-EPI 2021"],
    ["beta2", "5947", "ng/mL", 6, "609.00 - 2366.00"], ["IgG", "583.00", "mg/dL", 6, "650.00 - 1600.00"],
    ["IgM", "<21.0", "mg/dL", 7, "50.00 - 300.00"], ["IgA", "<33.0", "mg/dL", 7, "40.00 - 350.00"],
    ["kappa", "Pending", "", 8, undefined, "Result/s to follow: KAPPA / LAMBDA LIGHT CHAINS, FREE, SERUM"],
    ["lambda", "Pending", "", 8, undefined, "Result/s to follow: KAPPA / LAMBDA LIGHT CHAINS, FREE, SERUM"],
    ["ratio", "Pending", "", 8, undefined, "Result/s to follow: KAPPA / LAMBDA LIGHT CHAINS, FREE, SERUM"],
    ["mSpike", "Pending", "", 8, undefined, "Result/s to follow: PROTEIN ELECTROPHORESIS, SERUM"],
    ["ife", "Pending", "", 8, undefined, "Result/s to follow: IMMUNOTYPING, SERUM"],
  ]),
]

// Each tuple points to the original individual haemogram, not the generated summary on p30.
const inpatientCBC: [string, number, string, string, string][] = [
  ["2026-06-27", 66, "11.3", "152", "-"], ["2026-06-30", 65, "11.1", "139", "4.47"],
  ["2026-07-01", 64, "11.1", "26", "7.8"], ["2026-07-02", 63, "10.7", "111", "4.08"],
  ["2026-07-03", 62, "11.2", "94", "3.9"], ["2026-07-04", 61, "11.4", "108", "7.7"],
  ["2026-07-06", 60, "12.0", "102", "3.8"], ["2026-07-07", 59, "12.9", "102", "4.1"],
  ["2026-07-09", 58, "11.5", "107", "5.08"], ["2026-07-10", 57, "11.6", "107", "5.12"],
  ["2026-07-11", 56, "11.5", "100", "-"], ["2026-07-13", 55, "10.6", "90", "3.59"], ["2026-07-14", 54, "11.1", "75", "3.9"],
]
const inpatientChemistry: [string, number, string, string, string, string][] = [
  ["2026-06-27", 43, "1.63", "4.50", "7.96", "2.37"], ["2026-06-30", 42, "1.44", "5.11", "7.92", "1.95"],
  ["2026-07-01", 41, "1.71", "4.65", "8.56", "2.20"], ["2026-07-02", 40, "1.89", "4.46", "7.68", "1.75"],
  ["2026-07-03", 39, "1.86", "4.36", "7.99", "2.12"], ["2026-07-04", 38, "1.68", "4.51", "8.48", "2.64"],
  ["2026-07-06", 37, "2.17", "3.97", "9.14", "3.50"], ["2026-07-07", 36, "2.16", "4.30", "9.62", "4.08"],
  ["2026-07-09", 35, "2.47", "4.10", "8.69", "3.76"], ["2026-07-10", 34, "2.12", "4.05", "8.33", "3.07"],
  ["2026-07-11", 33, "1.86", "4.23", "7.98", "2.66"], ["2026-07-13", 32, "1.37", "4.58", "7.94", "2.34"], ["2026-07-14", 31, "1.35", "4.43", "8.00", "2.06"],
]
export const inpatientResults = [
  ...inpatientCBC.flatMap(([date, page, hb, plt, anc]) => results("pgi", date, date, [
    ["hemoglobin", hb, "gm/dL", page, "13.5 - 17.5"], ["platelets", plt, "x10^9/L", page, "150 - 450"], ["anc", anc, "x10^9/L", page, "1.8 - 7.7"],
  ], { dateBasis: "requisition" })),
  ...inpatientChemistry.flatMap(([date, page, cr, k, ca, phos]) => results("pgi", date, null, [
    ["creatinine", cr, "mg/dL", page, "0.5 - 1.2", [39, 41].includes(page) ? "Source annotation: Corr.clini./Rpt" : undefined],
    ["potassium", k, "mmol/L", page, "3.5 - 5"], ["calcium", ca, "mg/dl", page, "8.8 - 10.2"], ["phosphorus", phos, "mg/dL", page, "2.7 - 4.5"],
  ], { dateBasis: "requisition" })),
]

// Use only the current sample column from Max reports. Other columns repeat previous tests.
export const olderResults = [
  ...results("june2024", "2024-06-06", "2024-06-06", [
    ["urea", "49.0", "mg/dL", 1, "17.0 - 43.0"], ["creatinine", "1.69", "mg/dL", 1, "0.9 - 1.3"],
    ["egfr", "43.77", "mL/min/1.73m2", 1, undefined, "Lab-reported CKD-EPI 2021. MDRD 40.74."],
    ["calcium", "9.34", "mg/dL", 1, "8.8 - 10.6"], ["sodium", "137.0", "mmol/L", 1, "136 - 146"],
    ["potassium", "5.05", "mmol/L", 1, "3.5 - 5.1"], ["chloride", "103", "mmol/L", 1, "101 - 109"], ["bicarbonate", "27.8", "mmol/L", 1, "21 - 31"],
  ], { specimenTime: "17:30", reportedTime: "21:55" }),
  ...results("august2024", "2024-08-20", "2024-08-20", [
    ["hemoglobin", "11.9", "g/dl", 1, "13.0 - 17.0"], ["tlc", "4.2", "10~9/L", 1, "4.0-10.0"],
    ["platelets", "199", "10~9/L", 1, "150-410"], ["anc", "1.85", "10~9/L", 1, "2.0-7.0"],
    ["urea", "25.0", "mg/dL", 6, "17.0 - 43.0"], ["creatinine", "1.27", "mg/dL", 6, "0.9 - 1.3"],
    ["egfr", "61.59", "mL/min/1.73m2", 6, undefined, "Lab-reported CKD-EPI 2021. MDRD 56.61."],
    ["calcium", "9.92", "mg/dL", 6, "8.8 - 10.6"], ["sodium", "139.0", "mmol/L", 6, "136 - 146"],
    ["potassium", "5.34", "mmol/L", 6, "3.5 - 5.1"], ["chloride", "106", "mmol/L", 6, "101 - 109"], ["bicarbonate", "28.9", "mmol/L", 6, "21 - 31"],
    ["albumin", "4.4", "g/dL", 9, "3.5 - 5.2"], ["crp", "0.6", "mg/L", 12, "< 5.0"], ["urineProtein", "Nil", "", 13, "Nil"],
  ], { specimenTime: "10:39", reportedTimesByPage: { 1: "13:10", 6: "13:22", 9: "13:22", 12: "13:22", 13: "13:01" } }),
  ...results("september3", "2024-09-03", "2024-09-03", [
    ["hemoglobin", "11.6", "g/dl", 1, "13.0 - 17.0"], ["tlc", "5.3", "10~9/L", 1, "4.0-10.0"],
    ["platelets", "135", "10~9/L", 1, "150-410", "Corrected platelet count. The platelet count has also been rechecked microscopically."],
    ["anc", "3.13", "10~9/L", 1, "2.0-7.0"],
  ], { specimenTime: "08:54", reportedTime: "15:23" }),
  ...results("septemberMax", "2024-09-26", "2024-09-26", [
    ["pt", "11.4", "Sec", 1, "11.0 - 12.2"], ["inr", "0.97", "", 1],
    ["hemoglobin", "6.7", "g/dl", 2, "13.0 - 17.0"], ["tlc", "3.6", "10~9/L", 2, "4.0-10.0"],
    ["platelets", "135", "10~9/L", 2, "150-410"], ["anc", "2.37", "10~9/L", 2, "2.0-7.0"],
    ["urea", "54.0", "mg/dL", 4, "17.0 - 43.0"], ["creatinine", "5.23", "mg/dL", 5, "0.9 - 1.3"],
    ["egfr", "11.22", "mL/min/1.73m2", 5, undefined, "Lab-reported CKD-EPI 2021. MDRD 11.03."],
    ["calcium", "8.21", "mg/dL", 6, "8.8 - 10.6"], ["sodium", "139.0", "mmol/L", 6, "136 - 146"],
    ["potassium", "4.42", "mmol/L", 6, "3.5 - 5.1"], ["chloride", "104", "mmol/L", 6, "101 - 109"], ["bicarbonate", "27.7", "mmol/L", 7, "21 - 31"],
  ], { specimenTime: "05:16", reportedTimesByPage: { 1: "06:17", 2: "06:17", 4: "06:49", 5: "06:49", 6: "06:49", 7: "06:49" } }),
  ...results("septemberMax", "2024-09-30", "2024-09-30", [
    ["urea", "54.0", "mg/dL", 8, "17.0 - 43.0"], ["creatinine", "5.39", "mg/dL", 8, "0.9 - 1.3"],
    ["egfr", "10.82", "mL/min/1.73m2", 8, undefined, "Lab-reported CKD-EPI 2021. MDRD 10.65."],
    ["calcium", "7.95", "mg/dL", 8, "8.8 - 10.6"], ["sodium", "136.0", "mmol/L", 8, "136 - 146"],
    ["potassium", "3.95", "mmol/L", 8, "3.5 - 5.1"], ["chloride", "100", "mmol/L", 8, "101 - 109"], ["bicarbonate", "26.3", "mmol/L", 8, "21 - 31"],
    ["hemoglobin", "8.2", "g/dl", 10, "13.0 - 17.0"], ["tlc", "5.3", "10~9/L", 10, "4.0-10.0"],
    ["platelets", "146", "10~9/L", 10, "150-410"], ["anc", "3.94", "10~9/L", 10, "2.0-7.0"],
  ], { specimenTime: "09:49", reportedTimesByPage: { 8: "14:54", 10: "12:23" } }),
  ...results("october2024", "2024-10-07", "2024-10-07", [
    ["creatinine", "3.71", "mg/dL", 1, "0.70 - 1.30"], ["egfr", "17", "mL/min/1.73m2", 1, ">59", "Lab-reported CKD-EPI 2021"],
    ["urea", "72.00", "mg/dL", 1, "17.00 - 49.00"], ["albumin", "4.05", "g/dL", 1, "3.20 - 4.60"],
    ["calcium", "8.30", "mg/dL", 1, "8.80 - 10.20"], ["phosphorus", "5.30", "mg/dL", 1, "2.30 - 3.70"],
    ["sodium", "135.00", "mEq/L", 1, "136.00 - 145.00"], ["potassium", "3.77", "mEq/L", 1, "3.50 - 5.10"], ["chloride", "103.00", "mEq/L", 1, "98.00 - 107.00"],
    ["hemoglobin", "8.20", "g/dL", 3, "13.00 - 17.00"], ["tlc", "6.60", "thou/mm3", 3, "4.00 - 10.00"],
    ["anc", "4.69", "thou/mm3", 3, "2.00 - 7.00"], ["platelets", "214", "thou/mm3", 4, "150.00 - 410.00"],
  ], { specimenTime: "08:53:00", reportedTime: "13:09:46" }),
  ...results("dec2024", "2024-12-23", "2024-12-23", [["hemoglobin", "12.6", "g/dL", 1], ["anc", "5.02", "10*3/Ul", 1], ["platelets", "1.71", "Lacs/mm3", 1], ["creatinine", "1.83", "mg/dl", 2]]),
  ...results("jan2025", "2025-01-23", "2025-01-23", [["hemoglobin", "11.2", "g/dL", 1], ["anc", "1.86", "10*3/Ul", 1], ["platelets", "1.10", "Lacs/mm3", 1], ["creatinine", "1.65", "mg/dl", 2]]),
  ...results("mar2025", "2025-03-03", "2025-03-03", [["hemoglobin", "10.0", "g/dl", 4], ["anc", "1.73", "10~9/L", 4], ["platelets", "177", "10~9/L", 4], ["creatinine", "1.71", "mg/dL", 1], ["egfr", "42.96", "mL/min/1.73m2", 1, undefined, "Lab-reported CKD-EPI 2021; MDRD 40.10 is not mixed into this series"]]),
  ...results("mar31", "2025-03-31", "2025-03-31", [["hemoglobin", "10.7", "g/dL", 1], ["anc", "2.00", "10*3/Ul", 1], ["platelets", "1.33", "Lacs/mm3", 1], ["creatinine", "1.81", "mg/dl", 2], ["potassium", "6.60", "meq/L", 2]]),
  ...results("apr8", "2025-04-08", "2025-04-08", [["hemoglobin", "10.7", "g/dl", 2], ["anc", "3.76", "10~9/L", 2], ["platelets", "151", "10~9/L", 2]]),
  ...results("apr29", "2025-04-29", "2025-04-29", [["hemoglobin", "11.1", "g/dl", 4], ["anc", "1.48", "10~9/L", 4], ["platelets", "230", "10~9/L", 4], ["creatinine", "1.95", "mg/dL", 2], ["egfr", "36.66", "mL/min/1.73m2", 2, undefined, "Lab-reported CKD-EPI 2021; MDRD 34.44 is not mixed into this series"]]),
  ...results("may2025", "2025-05-21", "2025-05-21", [
    ["creatinine", "1.93", "mg/dL", 1, "0.70 - 1.30"], ["egfr", "37", "mL/min/1.73m2", 1, ">59", "Lab-reported CKD-EPI 2021"],
  ], { specimenTime: "09:23:00", reportedTime: "12:13:09" }),
  ...results("july2025", "2025-07-23", "2025-07-23", [
    ["urea", "34.0", "mg/dL", 1, "17.0 - 43.0"], ["creatinine", "1.86", "mg/dL", 1, "0.9 - 1.3"],
    ["egfr", "38.74", "mL/min/1.73m2", 1, undefined, "Lab-reported CKD-EPI 2021. MDRD 36.35."],
    ["calcium", "9.01", "mg/dL", 1, "8.8 - 10.6"], ["sodium", "139.0", "mmol/L", 1, "136 - 146"],
    ["potassium", "4.91", "mmol/L", 1, "3.5 - 5.1"], ["chloride", "106", "mmol/L", 1, "101 - 109"], ["bicarbonate", "22.7", "mmol/L", 1, "21 - 31"],
    ["hemoglobin", "12.2", "g/dl", 3, "13.0 - 17.0"], ["tlc", "4.4", "10~9/L", 3, "4.0-10.0"],
    ["platelets", "195", "10~9/L", 3, "150-410"], ["anc", "1.69", "10~9/L", 3, "2.0-7.0"],
  ], { specimenTime: "10:09", reportedTimesByPage: { 1: "13:31", 3: "13:20" } }),
  ...results("aug2025", "2025-08-27", "2025-08-27", [["creatinine", "1.83", "mg/dl", 1], ["potassium", "5.70", "meq/L", 1], ["uacr", "5.65", "mg/g creatinine", 3, "0.00 - 30.00"]]),
]

// A general laboratory follow-up, separate from the November interim myeloma panel.
export const decemberReport = {
  sourceId: "december" as const, specimenDate: "2026-12-21", specimenTime: "16:00", reportedDate: "2026-12-21",
  reportedTimesByPage: { 1: "20:03", 2: "20:58", 3: "20:58", 4: "20:42", 5: "20:42", 6: "20:03", 7: "20:03", 8: "20:03" },
}
export const decemberResults = results(decemberReport.sourceId, decemberReport.specimenDate, decemberReport.reportedDate, [
  ["crp", "54.4", "mg/L", 1, "< 5.0"], ["urineProtein", "Trace", "", 2, "Nil"],
  ["hemoglobin", "11.5", "g/dl", 4, "13.0 - 17.0"],
  ["tlc", "2.0", "10~9/L", 4, "4.0-10.0", "The laboratory marked this value critical (C)."],
  ["anc", "Not reported", "", 4, undefined, "Differential count pending. No ANC reported."],
  ["platelets", "172", "10~9/L", 4, "150-410"],
  ["urea", "31.0", "mg/dL", 6, "17.0 - 43.0"], ["creatinine", "1.29", "mg/dL", 6, "0.9 - 1.3"],
  ["egfr", "59.57", "mL/min/1.73m2", 6, undefined, "Lab-reported CKD-EPI 2021. MDRD 55.21."],
  ["calcium", "8.77", "mg/dL", 7, "8.8 - 10.6"], ["sodium", "133.0", "mmol/L", 7, "136 - 146"],
  ["potassium", "4.71", "mmol/L", 7, "3.5 - 5.1"], ["chloride", "103", "mmol/L", 7, "101 - 109"], ["bicarbonate", "27.0", "mmol/L", 8, "21 - 31"],
], decemberReport)
export const clinicalResults = [...olderResults, ...panelResults, ...inpatientResults, ...decemberResults].sort((a, b) =>
  a.date.localeCompare(b.date) || (a.specimenTime ?? "").localeCompare(b.specimenTime ?? "")
)
export const latestResults = panelResults.filter(result => result.sourceId === latestPanel.sourceId)
// Preserve legacy month labels, but correct their plotted limits from the original primary pages.
export const historicalIgLimits = [
  { legacyLabel: "Dec 2024", analyte: "IgM", raw: "<21.0", specimenDate: "2024-11-29", reportedDate: "2024-12-04", file: "/reports/2024-nov-myeloma-panel-post-aki.pdf", page: 7 },
  { legacyLabel: "Dec 2024", analyte: "IgA", raw: "<33.0", specimenDate: "2024-11-29", reportedDate: "2024-12-04", file: "/reports/2024-nov-myeloma-panel-post-aki.pdf", page: 7 },
  { legacyLabel: "Feb 2025", analyte: "IgM", raw: "<21.0", specimenDate: "2025-02-07", reportedDate: "2025-02-10", file: "/reports/2025-feb-myeloma-panel-mrd.pdf", page: 5 },
  { legacyLabel: "Aug 2025", analyte: "IgM", raw: "<21.0", specimenDate: "2025-08-20", reportedDate: "2025-08-21", file: "/reports/2025-aug-myeloma-screening-panel.pdf", page: 10 },
  { legacyLabel: "Apr 2026", analyte: "IgM", raw: "<21.0", specimenDate: "2026-04-13", reportedDate: "2026-04-15", file: "/reports/2026-apr-latest-myeloma-followup.pdf", page: 8 },
] as const
export function historicalIgChartValue(date: string, analyte: string, value: number) {
  return historicalIgLimits.some(limit => limit.legacyLabel === date && limit.analyte === analyte) ? null : value
}
export const clinicalLabels: Record<Analyte, string> = {
  urea: "Urea", sodium: "Sodium", chloride: "Chloride", bicarbonate: "Bicarbonate", urineProtein: "Urine protein", pt: "Prothrombin time", inr: "INR",
  kappa: "Kappa FLC", lambda: "Lambda FLC", ratio: "Kappa/lambda ratio", IgG: "IgG", IgA: "IgA", IgM: "IgM", hemoglobin: "Hemoglobin", anc: "ANC", platelets: "Platelets", egfr: "eGFR", creatinine: "Creatinine", tlc: "Total leukocytes", calcium: "Calcium", albumin: "Albumin", ldh: "LDH", beta2: "Beta-2 microglobulin", mSpike: "M-spike", ife: "Immunofixation", potassium: "Potassium", phosphorus: "Phosphorus", uacr: "Urine albumin/creatinine", crp: "C-reactive protein",
}
export function resultHref(result: ClinicalResult) { return `${clinicalSources[result.sourceId].href}#page=${result.publishedPage}` }
export function shortDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`))
}
export function chartValue(result: ClinicalResult) {
  // 1 lac/mm3 = 100 x10^9/L; raw units and result remain unchanged for audit.
  return result.value === null ? null : result.value * (result.unit === "Lacs/mm3" ? 100 : 1)
}
export type ChartPoint = { date: string; value: number | null; result?: ClinicalResult; legacy?: boolean; sortKey: string }
export function legacySortKey(date: string) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  const [month, year] = date.split(" ")
  return `${year}-${String(months.indexOf(month) + 1).padStart(2, "0")}-00`
}
export function chartSeries(analyte: Analyte, historical: { date: string; value: number }[]): ChartPoint[] {
  const measurements = clinicalResults.filter(result => result.analyte === analyte)
  return [
    ...historical.map(({ date, value }) => ({ date, value, legacy: true, sortKey: legacySortKey(date) })),
    ...measurements.map((result, i) => {
      // The myeloma and kidney panels on 21 May 2025 used distinct draws two minutes apart.
      const sameDay = result.date === measurements[i - 1]?.date || result.date === measurements[i + 1]?.date
      const time = sameDay && result.specimenTime ? " " + result.specimenTime.slice(0, 5) : ""
      return { date: shortDate(result.date) + time, value: chartValue(result), result, sortKey: result.date }
    }),
  ].sort((a, b) => a.sortKey.localeCompare(b.sortKey))
}

export const teclistamabRecord = {
  sourceId: "discharge" as const, sourcePages: [1, 2, 3], admissionDate: "2026-06-27", dischargeDate: "2026-07-15",
  documentedDoses: [{ date: "2026-06-30", mgPerKg: "0.06", mg: "4.5" }, { date: "2026-07-03", mgPerKg: "0.3", mg: "22.5" }, { date: "2026-07-07", mgPerKg: "1.5", mg: "112.5" }, { date: "2026-07-14", mgPerKg: "1.5", mg: "112.5" }],
  laterDoses: "Later entries are planned doses only; administration is not established by this source.",
}
