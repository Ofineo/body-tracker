# Tasks — v1.2

## Done (v1.0 / v1.1)
- [x] T1  Profile setup wizard (AppShell first-run)
- [x] T2  Profile settings page (height, age, start date, goals, recovery toggle, reminder time)
- [x] T3  Dexie IndexedDB schema v1 (checkIns, trainingSessions, savedExercises, profile)
- [x] T4  CheckIn type with all circumference, skinfold, and recovery fields
- [x] T5  CheckInForm (all fields, 3-reading skinfold, notes)
- [x] T6  Edit check-in page
- [x] T7  Quick Log (weight + sleep + RHR, replace-on-conflict confirm)
- [x] T8  Training session form (exercises, sets, reps, load, tempo, RPE, e1RM)
- [x] T9  Training session edit page
- [x] T10 Training list page (sessions per week flag, best e1RM per exercise)
- [x] T11 Saved exercises (reuse, muscle group assignment)
- [x] T12 Body fat calc: Jackson-Pollock 3-site, median skinfold, fat mass, lean mass, waist/height ratio
- [x] T13 Trends: 7-day weight avg, n-week change, weekly rate
- [x] T14 Recovery: 7-day averages, 28-day baseline, sleep-low flag, RHR-elevated flag
- [x] T15 Progress status: Progressing / Flat / Losing strength / Not enough data
- [x] T16 Muscle Focus: volume score, lagging sites, balance gaps, recovery flags
- [x] T17 Dashboard: summary cards, recovery card, status card, goal section, all charts, disclaimer
- [x] T18 History table (sort, edit, delete, 14-day gap warning)
- [x] T19 Due-today list (schedule-driven)
- [x] T20 Export/import JSON + CSV
- [x] T21 PWA icons in public/ (192 and 512)
- [x] T22 next-pwa in package.json (not yet configured)

## To Do — v1.2

### Task A: Data model migration (§15, §4.11.1)
- [x] A1  Add `ScaleReading` interface to `src/types/index.ts`; extend `Profile` with `primaryBodyFatMethod` and `lastBackupAt`
- [x] A2  Bump Dexie to version 2: add `scaleReadings` table (key: `id`, index: `date`); no changes to existing tables
- [x] A3  Add `src/lib/db/scale.ts`: getAll, getByDate, save, update, delete for ScaleReading
- [x] A4  Add `src/hooks/useScaleReadings.ts`
- [x] A5  Update `DEFAULT_PROFILE` with new fields; update `saveProfile` (spread merge is safe)
- [x] A6  Update JSON export to include `scaleReadings`, bump export version to 2; update import to handle both v1 and v2 files; write `lastBackupAt` on export
- [x] A7  Update CSV export to add scale reading columns

### Task B: Scale reading form and history (§4.11)
- [x] B1  `src/components/forms/ScaleReadingForm.tsx` with all §4.11.1 fields, range validation warnings, draft save/restore
- [x] B2  `src/app/scale/new/page.tsx`
- [x] B3  `src/app/scale/[id]/edit/page.tsx`
- [x] B4  `src/app/scale/page.tsx` — history list with edit/delete
- [x] B5  Add "Log scale reading" link to QuickLog
- [x] B6  Add "Log scale reading" link to CheckInForm
- [x] B7  Add "Scale" link to Nav

### Task C: Scale calculations (§4.12, §6.4–6.5) — pure functions
- [x] C1  `src/lib/calc/scaleBF.ts`: `filterStandard`, `sevenDayAvgScaleBF`, `scaleBFNoiseBand`
- [x] C2  `scaleBF.ts`: `matchedPairDiff` (skinfold minus scale, within 1 calendar day)
- [x] C3  `scaleBF.ts`: `leanMassCrossCheck` (|scale lean − skinfold lean|, within 1 calendar day)

### Task D: Dashboard additions (§11, §4.12.6–4.12.7)
- [x] D1  `src/components/dashboard/BodyFatCard.tsx` — both methods, matched-pair diff, §4.12.7 disclaimer
- [x] D2  Update `SummaryCards` to use primary method for the body fat summary card
- [x] D3  Update `DashboardCharts` body fat chart: add scale BF series + noise band shading when available
- [x] D4  Update Settings page: add "Primary body fat method" radio group
- [x] D5  Update `computeProgressStatus` to use primary method BF%
- [x] D6  Add BodyFatCard to dashboard page

### Task E: CheckInForm and QuickLog fixes (§2.4, §2.7, §2.9, §3.5)
- [x] E1  Fix recovery pre-fill bug: recovery fields (sleepHours, sleepScore, rhr) must NOT be pre-filled from last entry
- [x] E2  Add plausible-range warnings to CheckInForm (body weight, waist, skinfolds, sleep, RHR)
- [x] E3  Add draft save/restore to CheckInForm (localStorage key `draft:checkin`)

### Task F: PWA (§16)
- [x] F1  Create `public/manifest.json` with correct start_url, icons, display: standalone
- [x] F2  Remove next-pwa; write `public/sw.js` (cache-first app shell, network-first navigation, offline fallback)
- [x] F3  Register service worker in `src/app/layout.tsx` via inline script
- [x] F4  Create `public/offline.html` fallback page
- [x] F5  `src/components/shared/InstallBanner.tsx`: Android install prompt + iOS "Add to Home Screen" instructions (once, dismissible)
- [x] F6  Request `navigator.storage.persist()` on first launch in AppShell; show neutral note if not granted
- [x] F7  Add InstallBanner to layout
- [x] F8  SW update flow: post message on new SW ready; show "New version available — reload?" banner in layout

### Task G: Backup, share sheet, ICS (§14, §13.4)
- [x] G1  Add Web Share API "Share backup" button to export page (feature-detected, falls back to download)
- [x] G2  Show last-backup date and 14-day warning on export page
- [x] G3  `src/lib/export/ics.ts`: `generateICS()` returns VCALENDAR string with 4 recurring VEVENTs
- [x] G4  Add "Download calendar reminders (.ics)" button to export page

### Task H: Automated tests (§8 cases 1–25)
- [x] H1  Install vitest + jsdom dev dependencies; add `test` script to package.json
- [x] H2  `src/lib/calc/__tests__/bodyFat.test.ts` — cases 1–5
- [x] H3  `src/lib/calc/__tests__/trends.test.ts` — cases 6–7
- [x] H4  `src/lib/calc/__tests__/recovery.test.ts` — cases 8–11
- [x] H5  `src/lib/calc/__tests__/progressStatus.test.ts` — cases 12–13
- [x] H6  `src/lib/calc/__tests__/scaleBF.test.ts` — cases 14–21
- [x] H7  `src/lib/export/__tests__/ics.test.ts` — case 24
- [x] H8  `src/lib/export/__tests__/backup.test.ts` — case 25 (lastBackupAt warning logic)
- [x] H9  `src/components/forms/__tests__/scaleForm.test.ts` — cases 22–23 (validation logic unit test)
