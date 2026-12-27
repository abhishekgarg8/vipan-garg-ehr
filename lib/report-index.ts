// Page numbers refer to the physical pages of the PDF in /public/reports.
export const testLabels = {
  myeloma: "Myeloma panel",
  cbc: "CBC / blood counts",
  kidney: "Kidney function (KFT)",
  urine: "Urine tests",
  crp: "CRP",
  liver: "Liver function (LFT)",
  iron: "Iron / ferritin",
  coagulation: "Coagulation / INR",
  spep: "SPEP / M-spike",
  ife: "Immunofixation (IFE)",
  flc: "Free light chains (FLC)",
  ig: "Immunoglobulins",
  marrow: "Bone marrow",
  mrd: "MRD",
  fish: "FISH / cytogenetics",
  renalBiopsy: "Kidney biopsy",
  pet: "PET-CT",
  ct: "CT / HRCT",
  mri: "MRI",
  xray: "X-ray",
  ultrasound: "Ultrasound",
  cardiac: "Cardiac tests",
  micro: "Microbiology / culture",
  viral: "Viral screening",
  pulmonary: "Pulmonary tests",
  discharge: "Discharge record",
  treatment: "Treatment / orders",
  history: "History / consultation",
  other: "Other tests",
}

export type TestKey = keyof typeof testLabels
export type ReportEvent = {
  date: string // ISO day, month or year using only known precision
  label?: string // distinguish separate studies on the same date
  end?: string // only for a continuous episode
  issued?: string // when different from the specimen or study date
  tests: Partial<Record<TestKey, number>> // first relevant page per test
  terms?: string // additional verified keywords for this event
}
export type ReportMetadata = {
  name: string // short display title without dates or institution
  provider?: string
  status?: "Interim" | "Final" | "Provisional CBC"
  pending?: string
  pages: number
  events: ReportEvent[]
}
