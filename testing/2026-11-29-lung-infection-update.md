# November Lung Infection Update

## Scope

- Added the supplied 34-page report bundle unchanged as `2026-november-lung-infection-reports.pdf`.
- Recorded the family's history of a lung infection detected in November 2026 and treated with IV Tazact + levofloxacin for 7 days in the timeline, treatment summary and dated concerns.
- Treatment dates, doses, current antibiotic use and resolution are not inferred. The existing myeloma charts and latest Interim results are unchanged.
- The bundle's p. 33 is an older HRCT dated 24 November 2025; p. 34 is dated 9 November 2026. The older scan is not presented as evidence of recovery from this episode.

## Verification

- Source and published PDF are byte-identical; SHA-256 and 34-page count are recorded in `report-sources.json`.
- Local HTTP verification: all 54 PDF URLs passed and all 19 tracked report hashes matched.
- Chrome's existing session was used to verify report selection, PDF rendering, treatment text, timeline order, source links and mobile layout.
- A mobile overflow in the new timeline date label was identified and corrected before release.
- `npm test`: 63 passed, including source integrity, family attribution, chronology and unchanged Interim results.
- `npx tsc --noEmit --incremental false`, `npm run build` and `git diff --check`: passed.

## Screenshots

- [Report viewer](lung-infection-report-local.jpg)
- [Mobile report viewer](lung-infection-report-mobile-local.jpg)
- [Historical treatment](lung-infection-treatment-local.jpg)
- [Mobile timeline](lung-infection-timeline-mobile-local.jpg)

Production deployment and live verification remain separate release gates.
