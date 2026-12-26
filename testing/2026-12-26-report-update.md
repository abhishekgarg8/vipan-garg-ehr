# Report archive review, 26 December 2026

Of 29 clinical PDFs reviewed, 11 supplied missing records and 18 were already covered. The import adds 12 PDFs containing 78 pages. One mixed file supplied two records from different dates and providers. The timeline CSV served as an index. Six files in the paperwork and bills folder were excluded.

## New reports

The [source manifest](report-sources.json) records input and output hashes, page counts and page selections. Nine PDFs are byte-for-byte copies. The three extracted PDFs preserve the selected pages without transcription or redaction.

| Source date | Included records | Pages added |
| --- | --- | ---: |
| 6 Jun 2024 | Kidney function, calcium and uric acid | 2 |
| 19 Jul 2024 | Interim myeloma and kidney panel | 15 |
| 20 Aug 2024 | Wellwise blood and urine profile | 14 |
| 3–7 Sep 2024 | CBC from pages 1–2 and inpatient orders from page 5 as separate PDFs | 3 |
| 12–13 Sep 2024 | Medanta electrophoresis and immunofixation sheets for the 11 September sample | 2 |
| 26 and 30 Sep 2024 | Blood counts, kidney function and PT-INR | 11 |
| 7 Oct 2024 | Kidney function and CBC | 5 |
| 21 May 2025 | Final myeloma panel from the 09:21 sample, distinct from the archived 09:23 kidney sample | 12 |
| 23 Jul 2025 | Kidney function and CBC | 4 |
| 14–15 Jul 2026 bundle | Handwritten June and July treatment plans from pages 18 and 1, in chronological order | 2 |
| 21 Dec 2026 | Kidney function, CRP, urinalysis and provisional CBC | 8 |

The September bundle's chest CT is already in the Synergy collection on page 7. Admission details, billing pages and labels were excluded. The Medanta chart references the protein studies on pages 89–90 but lacks the two result sheets. The July 2026 bundle also included previously archived discharge records and repeated scans. The site distinguishes handwritten plans from administrations documented in the signed discharge record.

## How the 18 other sources matched

The review used file hashes, normalized page text, specimen times, laboratory identifiers and visual comparisons for scans.

| Year | Source files | Matching records |
| --- | ---: | --- |
| 2024 | 4 | The 10 February visit is on pages 2–3 of the Amrita summary. The March history and 29 November panel were present. The 13 pages from 9–21 September match pages 99, 101, 105, 107, 129, 135, 137 and 196–201 of the Medanta hospitalization file. |
| 2025 | 5 | The combined February file contains the 7 February panel on pages 1–13 and the 17–18 February marrow and MRD reports on pages 15 and 14. The 20 August, 27 August and 26 December sources matched existing PDFs. |
| 2026 | 9 | The March PET-CT, April panel, April MRD (marrow file, page 2) and May panel were present. The June–July bundle contains a derived summary and 17 lab pages already on pages 8–13, 20–23 and 31–37 of the inpatient file. The July and August panels match after pagination. The 3 November final report covers the 31 October interim specimen. The November lung reports match pages 24–26, 12–14, 18–23 and 6–11 of the larger collection. |

The archive now has 63 listings. Two identical copies (August 2025 and April 2026) and the shorter February 2025 panel no longer have separate listings. All 54 original PDF URLs and files remain intact.

## Verification

- All 78 imported pages matched the corresponding source renders. The import script reproduced the 12 reviewed hashes with `--iphone-only`.
- The February and May 2025 hemoglobin points and the 2025 neutrophil timeline were checked against the dated results. The December CBC retains its critical white cell flag and pending differential. The ANC chart has a gap for that date. November remains the latest interim myeloma panel.
- All 71 automated tests passed. TypeScript, the production build and Git whitespace checks passed.
- The local HTTP check passed for 63 PDF URLs and 31 manifest hashes.
- In an existing Chrome session, all 12 additions opened with matching selections, viewer titles and external links. Desktop and 390 × 844 checks covered the archive, six charts and source links. Screenshots were kept locally to avoid publishing additional copies of the records.
