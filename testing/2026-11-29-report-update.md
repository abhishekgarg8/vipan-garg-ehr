# Report Update QA - 29 November 2026

## Sources and Scope

- `myeloma-review-30oct-2026.pdf`: specimen 31 October 2026 at 08:23; Final report 3 November at 16:05:49; 14 pages. The filename is not the specimen date.
- `myelomareview-nov29-2026.pdf`: specimen 28 November 2026 at 15:47; Interim report 29 November; 8 pages. Printed issue times vary by page from 09:57:31 to 09:57:49.
- Both archive PDFs are byte-identical to the supplied originals; hashes are in `report-sources.json`.
- The archive now contains 53 reports. All six existing charts include the available new results, using specimen dates.
- November FLC, electrophoresis and immunotyping remain pending. No zero, carried-forward value, final status, new medication, or treatment-response conclusion is inferred.
- IgA/IgM reporting limits and the uncertain October M-spike remain nonnumeric. Latest markers, timeline, dated findings, and record dates use the new panels.

## Verification

- `npm test`: 58 passed, including independent fixtures, actual PDF-page text checks, chart chronology, pending states, and rendered narrative checks.
- `npx tsc --noEmit --incremental false`: passed.
- `npm run build`: passed; both application routes were generated successfully.
- `git diff --check`: passed.
- `node testing/verify-report-http.mjs http://127.0.0.1:3000`: 53 PDF URLs passed; 18 manifest asset hashes matched.
- Visually compared source pages for the added values, report status, and dates with the extracted text.
- Existing Chrome session, desktop and 390 x 844 mobile: both new reports open in the embedded PDF viewer with the correct 14/8 page counts; selection, title and external link agree.
- Six charts render through 28 November; latest eGFR and Ig tooltips retain exact values, Interim status, dates, times and source pages.
- Latest marker table has 18 source-linked rows, including five pending entries. Mobile report selection scrolls the viewer below navigation. No page-wide horizontal overflow or browser console errors observed.
- Independent staff/CTO implementation and review completed with no blocking findings.

## Screenshots

- [October final PDF](october31-final-local.jpg)
- [November interim PDF](november-interim-local.jpg)
- [Mobile PDF viewer](november-interim-mobile-local.jpg)
- [Desktop charts](november-charts-desktop-local.jpg)
- [Mobile charts](november-charts-mobile-local.jpg)
- [Mobile latest results](november-markers-mobile-local.jpg)

Post-deployment checks remain a separate release gate; local browser and build results alone do not establish deployment.
