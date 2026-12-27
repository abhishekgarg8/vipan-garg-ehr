import type { ReportMetadata } from "./report-index"

// For the myeloma panels, the kidney shortcut targets creatinine / eGFR.
const monitoringTerms = "ANC creatinine eGFR IgG IgA IgM LDH calcium albumin beta-2 microglobulin B2M urea BUN"
const electrolyteTerms = "urea uric acid electrolytes sodium potassium calcium"
const chemistryTerms = electrolyteTerms + " ANC creatinine phosphorus LDH albumin AST ALT bilirubin"

export const recentReportIndex: Record<string, ReportMetadata> = {
  "2026-december-21-max-labs": {
    name: "Kidney function, CRP, urinalysis & CBC",
    provider: "Max Lab",
    status: "Provisional CBC",
    pages: 8,
    pending: "Differential leukocyte count (DLC) pending",
    events: [
      { date: "2026-12-21", tests: { crp: 1, urine: 2, cbc: 4, kidney: 6 }, terms: "urinalysis creatinine eGFR urea electrolytes sodium potassium calcium bicarbonate albumin" },
    ],
  },
  "2026-november-28-myeloma-interim": {
    name: "Myeloma panel",
    provider: "Dr Lal PathLabs",
    status: "Interim",
    pages: 8,
    pending: "SPEP, IFE and free light chains pending",
    // Page 8 lists the pending tests. Only assays with results are indexed.
    events: [
      { date: "2026-11-28", issued: "2026-11-29", tests: { myeloma: 1, cbc: 1, kidney: 5, ig: 6 }, terms: monitoringTerms },
    ],
  },
  "2026-november-lung-infection": {
    name: "Lung infection · HRCT, cultures & blood tests",
    provider: "Park Hospital, Max Lab, Dr Lal PathLabs & Mirchias Diagnostics",
    pages: 34,
    events: [
      { date: "2026-11-24", issued: "2026-11-26", label: "Sputum culture", tests: { micro: 1, pulmonary: 1 }, terms: "sputum culture sensitivity" },
      { date: "2026-11-19", tests: { cbc: 2, crp: 4, kidney: 4 }, terms: electrolyteTerms + " ANC creatinine phosphorus" },
      { date: "2026-11-16", tests: { crp: 6, kidney: 7, cbc: 9 }, terms: electrolyteTerms + " ANC creatinine eGFR phosphorus" },
      { date: "2026-11-16", label: "Procalcitonin", tests: { other: 11 }, terms: "procalcitonin PCT" },
      { date: "2026-11-13", issued: "2026-11-15", label: "Urine culture", tests: { micro: 15, urine: 15 }, terms: "urine culture sensitivity" },
      { date: "2026-11-13", label: "Urinalysis", tests: { urine: 16 }, terms: "routine urinalysis microscopy" },
      { date: "2026-11-12", issued: "2026-11-14", label: "BAL · culture & sensitivity", tests: { micro: 12, pulmonary: 12 }, terms: "BAL bronchoalveolar lavage fluid culture Pseudomonas aeruginosa antibiotic sensitivity" },
      { date: "2026-11-12", issued: "2026-11-16", label: "BAL · additional sensitivities", tests: { micro: 13, pulmonary: 13 }, terms: "BAL antibiotic susceptibility sensitivity" },
      { date: "2026-11-12", issued: "2026-11-14", label: "BAL · Pneumocystis PCR", tests: { micro: 18, pulmonary: 18 }, terms: "BAL Pneumocystis jirovecii PCR PJP" },
      { date: "2026-11-12", issued: "2026-11-14", label: "BAL · BioFire pneumonia PCR", tests: { micro: 20, pulmonary: 20, viral: 21 }, terms: "BAL BioFire pneumonia plus multiplex PCR Pseudomonas aeruginosa" },
      { date: "2026-11-12", issued: "2026-11-13", label: "BAL · AFB stain", tests: { micro: 24, pulmonary: 24 }, terms: "BAL AFB stain acid fast bacilli" },
      { date: "2026-11-12", issued: "2026-11-13", label: "BAL · cytology", tests: { pulmonary: 25 }, terms: "BAL cytology malignant cells" },
      { date: "2026-11-12", issued: "2026-11-14", label: "BAL · culture & fungal stain", tests: { micro: 26, pulmonary: 26 }, terms: "BAL KOH fungal microscopy Pseudomonas aeruginosa culture" },
      { date: "2026-11-10", tests: { crp: 27, cbc: 28, coagulation: 31 }, terms: "ANC PT INR APTT" },
      { date: "2026-11-10", label: "Procalcitonin", tests: { other: 30 }, terms: "procalcitonin PCT" },
      { date: "2026-11-09", tests: { ct: 34 }, terms: "HRCT chest thorax" },
      // A separate, signed study in the same PDF.
      { date: "2025-11-24", tests: { ct: 33 }, terms: "HRCT chest thorax" },
    ],
  },
  "2026-october-31-myeloma-final": {
    name: "Myeloma panel & CRP",
    provider: "Dr Lal PathLabs",
    status: "Final",
    pages: 14,
    events: [
      { date: "2026-10-31", issued: "2026-11-03", tests: { myeloma: 1, cbc: 1, kidney: 5, crp: 6, spep: 7, ife: 9, ig: 10, flc: 12 }, terms: monitoringTerms },
    ],
  },
  "2026-october-myeloma-final": {
    name: "Myeloma panel",
    provider: "Dr Lal PathLabs",
    status: "Final",
    pages: 13,
    events: [
      { date: "2026-10-02", issued: "2026-10-05", tests: { myeloma: 1, cbc: 1, kidney: 5, spep: 6, ife: 8, ig: 9, flc: 11 }, terms: monitoringTerms },
    ],
  },
  "2026-august-myeloma-final": {
    name: "Myeloma panel",
    provider: "Dr Lal PathLabs",
    status: "Final",
    pages: 13,
    events: [
      { date: "2026-08-28", issued: "2026-08-31", tests: { myeloma: 1, spep: 1, ife: 3, flc: 5, cbc: 7, kidney: 11, ig: 12 }, terms: monitoringTerms },
    ],
  },
  "2026-july-myeloma-final": {
    name: "Myeloma panel",
    provider: "Dr Lal PathLabs",
    status: "Final",
    pages: 13,
    events: [
      { date: "2026-07-30", issued: "2026-08-01", tests: { myeloma: 1, cbc: 1, kidney: 5, spep: 6, ife: 8, ig: 9, flc: 11 }, terms: monitoringTerms },
    ],
  },
  "2026-july-pgi-discharge": {
    name: "Discharge summary · Teclistamab initiation",
    provider: "PGIMER Chandigarh",
    pages: 12,
    events: [
      { date: "2026-06-27", end: "2026-07-15", tests: { discharge: 1, treatment: 1, history: 2 }, terms: "PGI step-up doses hospital course discharge advice" },
    ],
  },
  "2026-june-pgi-reports": {
    name: "Inpatient labs · CBC, chemistry, CRP & ferritin",
    provider: "PGIMER Chandigarh",
    pages: 37,
    // The hospital prints requisition dates. Ferritin is absent on 6 July and in June.
    events: [
      { date: "2026-07-14", tests: { kidney: 1, crp: 1, liver: 1, iron: 14, cbc: 24 }, terms: chemistryTerms },
      { date: "2026-07-13", tests: { kidney: 2, crp: 2, liver: 2, iron: 15, cbc: 25 }, terms: chemistryTerms },
      { date: "2026-07-11", tests: { kidney: 3, crp: 3, liver: 3, iron: 16, cbc: 26 }, terms: chemistryTerms },
      { date: "2026-07-10", tests: { kidney: 4, crp: 4, liver: 4, iron: 17, cbc: 27 }, terms: chemistryTerms },
      { date: "2026-07-09", tests: { kidney: 5, crp: 5, liver: 5, iron: 18, cbc: 28 }, terms: chemistryTerms },
      { date: "2026-07-07", tests: { kidney: 6, crp: 6, liver: 6, iron: 19, cbc: 29 }, terms: chemistryTerms },
      { date: "2026-07-06", tests: { kidney: 7, crp: 7, liver: 7, cbc: 30 }, terms: chemistryTerms },
      { date: "2026-07-04", tests: { kidney: 8, crp: 8, liver: 8, iron: 20, cbc: 31 }, terms: chemistryTerms },
      { date: "2026-07-03", tests: { kidney: 9, crp: 9, liver: 9, iron: 21, cbc: 32 }, terms: chemistryTerms },
      { date: "2026-07-02", tests: { kidney: 10, crp: 10, liver: 10, iron: 22, cbc: 33 }, terms: chemistryTerms },
      { date: "2026-07-02", label: "Troponin T & pro-BNP", tests: { cardiac: 37 }, terms: "troponin T pro-BNP proBNP" },
      { date: "2026-07-01", tests: { kidney: 11, crp: 11, liver: 11, iron: 23, cbc: 34 }, terms: chemistryTerms },
      { date: "2026-06-30", tests: { kidney: 12, crp: 12, liver: 12, cbc: 35 }, terms: chemistryTerms },
      { date: "2026-06-27", tests: { kidney: 13, crp: 13, liver: 13, cbc: 36 }, terms: chemistryTerms },
    ],
  },
  "2026-june-pre-teclista": {
    name: "Pre-Teclistamab screening & baseline labs",
    provider: "PGIMER Chandigarh & Max Lab",
    pages: 10,
    events: [
      { date: "2026-06-29", issued: "2026-07-01", label: "TB screening · IGRA", tests: { micro: 1 }, terms: "IGRA interferon gamma release assay TB tuberculosis" },
      { date: "2026-06-27", tests: { cbc: 3, kidney: 4, crp: 4, liver: 4 }, terms: chemistryTerms },
      { date: "2026-06-27", issued: "2026-06-28", tests: { ig: 5 }, terms: "IgG" },
      { date: "2026-06-27", issued: "2026-06-28", label: "Total anti-HBc", tests: { viral: 7 }, terms: "hepatitis B core antibody anti-HBc total" },
      { date: "2026-06-27", label: "HbA1c", tests: { other: 6 }, terms: "HbA1c glycated hemoglobin" },
      { date: "2026-06-27", label: "Hepatitis C antibody", tests: { viral: 8 }, terms: "hepatitis C HCV antibody" },
      { date: "2026-06-27", issued: "2026-06-28", label: "IgM anti-HBc", tests: { viral: 9 }, terms: "hepatitis B core antibody anti-HBc IgM" },
      { date: "2026-06-27", label: "Hepatitis B surface antigen", tests: { viral: 10 }, terms: "hepatitis B surface antigen HBsAg" },
    ],
  },
  "2026-may-myeloma-final": {
    name: "Myeloma panel",
    provider: "Dr Lal PathLabs",
    status: "Final",
    pages: 13,
    events: [
      { date: "2026-05-28", issued: "2026-05-30", tests: { myeloma: 1, cbc: 1, kidney: 5, spep: 6, ife: 8, ig: 10, flc: 11 }, terms: monitoringTerms },
    ],
  },
  "bone-marrow-may-2026": {
    name: "Bone marrow biopsy & flow cytometry MRD",
    provider: "PGIMER Chandigarh",
    pages: 2,
    events: [
      { date: "2026-04-25", issued: "2026-04-29", tests: { mrd: 2 }, terms: "bone marrow flow cytometry aspirate" },
      { date: "2026-04-24", issued: "2026-05-06", tests: { marrow: 1 }, terms: "aspiration trephine biopsy" },
    ],
  },
  "2026-apr-latest": {
    name: "Myeloma follow-up & kidney function",
    provider: "Dr Lal PathLabs",
    status: "Final",
    pages: 11,
    events: [
      { date: "2026-04-13", issued: "2026-04-15", tests: { myeloma: 1, cbc: 1, kidney: 3, spep: 5, ife: 7, ig: 8, flc: 9 }, terms: electrolyteTerms + " ANC creatinine eGFR IgG IgA IgM phosphorus albumin" },
    ],
  },
  "march-2026-pet-ct": {
    name: "Whole-body FDG PET-CT",
    provider: "Max Healthcare",
    pages: 4,
    events: [{ date: "2026-03-23", tests: { pet: 1 }, terms: "18F FDG" }],
  },
  "2026-2025-kft-cbc": {
    name: "Kidney function & CBC",
    provider: "Max Lab",
    pages: 4,
    events: [{ date: "2026-03-19", tests: { kidney: 1, cbc: 3 }, terms: electrolyteTerms + " ANC creatinine eGFR" }],
  },
  "dec-2025-myeloma": {
    name: "Myeloma panel · free light chains & SPEP",
    provider: "Max Lab",
    pages: 2,
    // Both pages use the same sample ID. The SPEP order was placed the next day.
    events: [
      { date: "2025-12-26", issued: "2026-01-04", label: "Free light chains", tests: { myeloma: 1, flc: 1 } },
      { date: "2025-12-26", issued: "2025-12-29", label: "Protein electrophoresis", tests: { myeloma: 2, spep: 2 } },
    ],
  },
  "2025-kft-cbc": {
    name: "Kidney function & CBC",
    provider: "Max Lab",
    pages: 4,
    events: [{ date: "2025-12-25", tests: { kidney: 1, cbc: 3 }, terms: electrolyteTerms + " ANC creatinine eGFR" }],
  },
  "2025-aug-discharge": {
    name: "Discharge summary · maintenance therapy",
    provider: "Max Hospital Mohali",
    pages: 10,
    // The pages were scanned in reverse order.
    events: [{ date: "2025-08-21", tests: { discharge: 10, treatment: 10 }, terms: "daratumumab denosumab pomalidomide" }],
  },
  "2025-aug-screening": {
    name: "Myeloma screening panel",
    provider: "Dr Lal PathLabs",
    status: "Interim",
    pages: 13,
    pending: "Serum immunotyping (IFE) pending",
    events: [
      { date: "2025-08-20", issued: "2025-08-21", tests: { myeloma: 1, cbc: 1, kidney: 6, spep: 7, ig: 10, flc: 11 }, terms: monitoringTerms },
    ],
  },
  "2025-may-21-myeloma-final": {
    name: "Myeloma panel · 09:21",
    provider: "Dr Lal PathLabs",
    status: "Final",
    pages: 12,
    events: [
      { date: "2025-05-21", issued: "2025-05-24", tests: { myeloma: 1, kidney: 1, cbc: 3, spep: 5, ife: 7, ig: 9, flc: 10 }, terms: monitoringTerms },
    ],
  },
  "2025-feb-mrd": {
    name: "Myeloma panel, bone marrow biopsy & MRD",
    provider: "Dr Lal PathLabs & PGIMER Chandigarh",
    pages: 15,
    events: [
      { date: "2025-02-18", issued: "2025-02-20", tests: { mrd: 14 }, terms: "bone marrow flow cytometry aspirate" },
      { date: "2025-02-17", issued: "2025-02-24", tests: { marrow: 15 }, terms: "aspiration trephine biopsy" },
      { date: "2025-02-07", issued: "2025-02-10", tests: { myeloma: 1, spep: 1, ife: 3, ig: 5, flc: 6, kidney: 8, cbc: 10, liver: 12 }, terms: monitoringTerms },
    ],
  },
  "2026-july-pgi-discharge-original": {
    name: "Original discharge & follow-up card",
    provider: "PGIMER Chandigarh",
    pages: 3,
    events: [
      { date: "2026-06-27", end: "2026-07-15", tests: { discharge: 1, history: 2, treatment: 3 }, terms: "PGI Teclistamab dose schedule" },
    ],
  },
  "2026-july-pgi-treatment-plans": {
    name: "Teclistamab orders · handwritten plans",
    provider: "PGIMER Chandigarh",
    pages: 2,
    events: [
      { date: "2026-07-14", tests: { treatment: 2 }, terms: "weekly immunotherapy" },
      { date: "2026-07-07", tests: { treatment: 1 }, terms: "premedication" },
      { date: "2026-07-03", tests: { treatment: 1 }, terms: "step-up premedication" },
      { date: "2026-06-30", tests: { treatment: 1 }, terms: "step-up premedication tocilizumab" },
      { date: "2026-06-16", tests: { treatment: 1 }, terms: "admission plan" },
    ],
  },
  "2025-sep-discharge": {
    name: "Oncology discharge summary & bill",
    provider: "Max Hospital Mohali",
    pages: 15,
    events: [{ date: "2025-09-23", tests: { discharge: 11, treatment: 11 }, terms: "daratumumab denosumab pomalidomide maintenance receipt" }],
  },
  "2025-august-29-anti-hbs": {
    name: "Hepatitis B surface antibody titre",
    provider: "Swasthya Diagnostics",
    status: "Final",
    pages: 1,
    events: [{ date: "2025-08-27", issued: "2025-08-29", tests: { viral: 1 }, terms: "anti-HBs HBsAb" }],
  },
  "2025-august-27-iron-ferritin": {
    name: "Iron studies & ferritin",
    provider: "Swasthya Diagnostics",
    status: "Final",
    pages: 2,
    events: [{ date: "2025-08-27", tests: { iron: 1 }, terms: "TIBC UIBC transferrin saturation TSAT" }],
  },
  "2025-august-27-kidney-urine-screening": {
    name: "Kidney function, urinalysis & viral screening",
    provider: "Swasthya Diagnostics",
    status: "Final",
    pages: 3,
    events: [
      { date: "2025-08-27", label: "Kidney function, viral screening & urinalysis", tests: { kidney: 1, viral: 1, urine: 2 }, terms: "creatinine HIV hepatitis B C HBsAg HCV electrolytes urea sodium potassium uric acid urine microscopy" },
      { date: "2025-08-27", label: "Urine albumin / creatinine ratio", tests: { urine: 3 }, terms: "UACR spot urine albumin creatinine ratio" },
    ],
  },
  "2025-august-20-liver-function": {
    name: "Liver function",
    provider: "Dr Lal PathLabs",
    status: "Final",
    pages: 2,
    events: [{ date: "2025-08-20", tests: { liver: 1 }, terms: "bilirubin albumin ALT AST" }],
  },
  "2025-july-23-kidney-cbc": {
    name: "Kidney function & CBC",
    provider: "Max Lab",
    pages: 4,
    events: [{ date: "2025-07-23", tests: { kidney: 1, cbc: 3 }, terms: electrolyteTerms + " ANC creatinine eGFR" }],
  },
  "2025-may-21-kidney-function": {
    name: "Kidney function · 09:23",
    provider: "Dr Lal PathLabs",
    status: "Final",
    pages: 2,
    events: [{ date: "2025-05-21", tests: { kidney: 1 }, terms: electrolyteTerms + " creatinine eGFR phosphorus albumin" }],
  },
  "2025-april-29-max-labs": {
    name: "Fasting glucose, kidney function & CBC",
    provider: "Max Lab",
    pages: 5,
    events: [{ date: "2025-04-29", tests: { other: 1, kidney: 2, cbc: 4 }, terms: electrolyteTerms + " ANC creatinine eGFR fasting blood sugar FBS" }],
  },
  "2025-april-08-renal-labs": {
    name: "Potassium & CBC",
    provider: "Max Lab",
    pages: 3,
    events: [
      { date: "2025-04-08", label: "Potassium", tests: { other: 1 }, terms: "potassium electrolytes renal follow-up" },
      { date: "2025-04-08", tests: { cbc: 2 }, terms: "ANC" },
    ],
  },
  "2025-march-31-nephrology-labs": {
    name: "CBC, kidney function & urinalysis",
    provider: "Swasthya Diagnostics",
    status: "Final",
    pages: 3,
    events: [{ date: "2025-03-31", tests: { cbc: 1, kidney: 2, urine: 2 }, terms: electrolyteTerms + " ANC creatinine nephrology phosphorus urinalysis urine protein microscopy" }],
  },
  "2025-march-03-max-labs": {
    name: "Kidney function, liver function & CBC",
    provider: "Max Lab",
    pages: 5,
    events: [{ date: "2025-03-03", tests: { kidney: 1, liver: 3, cbc: 4 }, terms: electrolyteTerms + " ANC creatinine eGFR bilirubin albumin ALT AST" }],
  },
  "2025-january-23-nephrology-labs": {
    name: "CBC, kidney function & urinalysis",
    provider: "Swasthya Diagnostics",
    status: "Final",
    pages: 3,
    events: [{ date: "2025-01-23", tests: { cbc: 1, kidney: 2, urine: 2 }, terms: electrolyteTerms + " ANC creatinine nephrology phosphorus urinalysis urine protein microscopy" }],
  },
}
