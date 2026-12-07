# Design Document — v1.2

## Architecture Overview

Single-page Next.js 14 app (App Router). All data lives in IndexedDB via Dexie.js. No server. Deployed as a static export or standard Next.js SSG. Registered as a PWA via a hand-written service worker (replacing next-pwa, which is incompatible with App Router static export).

```
src/
  app/                   Next.js App Router pages
    page.tsx             Home / Quick Log (start_url)
    check-in/
      page.tsx           New check-in
      [id]/edit/page.tsx Edit check-in
    scale/
      page.tsx           Scale history
      new/page.tsx       New scale reading
      [id]/edit/page.tsx Edit scale reading
    training/…           (unchanged)
    history/page.tsx     Check-in history
    settings/page.tsx    Settings (adds primary BF method)
    export/page.tsx      Export / import / backup
  components/
    dashboard/           SummaryCards, RecoveryCard, StatusCard,
                         GoalSection, MuscleFocusPanel, DashboardCharts,
                         BodyFatCard (new)
    forms/
      CheckInForm.tsx    (adds scale link, fixes recovery pre-fill, adds range warnings)
      QuickLog.tsx       (adds scale link)
      ScaleReadingForm.tsx (new)
    shared/              AppShell, Nav, ConfirmDialog, DueTodayList, InstallBanner (new)
  hooks/
    useCheckIns.ts
    useProfile.ts
    useTraining.ts
    useScaleReadings.ts  (new)
  lib/
    calc/
      bodyFat.ts         (unchanged)
      e1rm.ts            (unchanged)
      muscleFocus.ts     (unchanged)
      progressStatus.ts  (uses primary method)
      recovery.ts        (unchanged)
      scaleBF.ts         (new — standard-reading filter, 7-day avg, noise band, matched pair, lean cross-check)
      trends.ts          (unchanged)
    db/
      index.ts           (version 2 migration — adds scaleReadings table, new profile fields)
      checkins.ts        (unchanged)
      profile.ts         (DEFAULT_PROFILE updated)
      scale.ts           (new CRUD)
      training.ts        (unchanged)
    export/
      csv.ts             (adds scale columns)
      json.ts            (adds scaleReadings, version bump to 2)
      ics.ts             (new — generates .ics reminder file)
    reminders/
      schedule.ts        (unchanged)
  types/
    index.ts             (adds ScaleReading, extends Profile)
public/
  manifest.json          (new)
  sw.js                  (new hand-written service worker)
  offline.html           (new fallback page)
  icon-192.png           (exists)
  icon-512.png           (exists)
```

## Data Model

### Profile (extended)
```ts
interface Profile {
  id: 'profile'
  heightCm: number
  age: number
  startDate: string
  targetBodyFatPct: number
  targetWaistCm: number | null
  recoveryTrackingEnabled: boolean
  reminderTimeHH: number | null
  reminderTimeMM: number | null
  primaryBodyFatMethod: 'skinfold' | 'scale'   // NEW — default 'skinfold'
  lastBackupAt: string | null                   // NEW — ISO date, updated on export
}
```

### ScaleReading (new table)
```ts
interface ScaleReading {
  id: string
  date: string                    // yyyy-MM-dd
  time: string | null             // HH:MM
  bodyWeightKg: number | null
  bodyFatPct: number | null
  fatMassKg: number | null
  leanMassKg: number | null
  muscleMassKg: number | null
  boneMassKg: number | null
  bodyWaterPct: number | null
  visceralFatRating: number | null
  metabolicAge: number | null
  isStandardReading: boolean      // true = fasted, pre-exercise
  notes: string
  createdAt: string
  updatedAt: string
}
```

### CheckIn (unchanged shape — existing data safe)
No changes to CheckIn fields. `bodyFatPct` continues to hold the skinfold-derived value.

### DB versioning
- Version 1 → Version 2: add `scaleReadings` table; profile gains `primaryBodyFatMethod` and `lastBackupAt` via `saveProfile` merge (no destructive migration needed for profile since it uses `put` with spread defaults). The Dexie `version(2)` block adds only the new table; existing tables are untouched.

## Calculation Modules

### scaleBF.ts (new, all pure functions)
```
filterStandard(readings)                        → ScaleReading[]
sevenDayAvgScaleBF(readings, date)              → number | null   (≥3 std readings in 7d)
scaleBFNoiseBand(readings, date)                → {mean, sd} | null  (≥14 std readings in 28d)
matchedPairDiff(checkIns, scaleReadings, date)  → number | null   (skinfold−scale, within 1 day)
leanMassCrossCheck(checkIns, scaleReadings, date) → number | null (|diff| in kg, within 1 day)
```

All functions take arrays as input and return plain values — no side effects, no DB calls.

## PWA

### manifest.json
```json
{
  "name": "Body Progress Tracker",
  "short_name": "Tracker",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#16a34a",
  "background_color": "#f9fafb",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

### Service Worker (sw.js)
- Cache-first strategy for app shell (HTML, JS, CSS, icons).
- Network-first with cache fallback for navigation requests.
- On new SW activation: post message to client; client shows "New version available — reload?" banner; activates only on user confirmation (`skipWaiting` deferred).
- Offline fallback: serves `/offline.html` for navigation requests when network and cache both fail.

### Draft saving
- `CheckInForm` and `ScaleReadingForm` write form values to `localStorage` on every change (`useEffect` on `watch()`). Key: `draft:checkin` / `draft:scale`. On mount, restored if present. Cleared on successful save.

### Install banner
- `InstallBanner` component listens for `beforeinstallprompt` (stores event). Shows "Install app" button. On iOS Safari (UA check), shows "Tap Share → Add to Home Screen" once; dismissal stored in `localStorage` as `ios-install-dismissed`.

## Export / Backup

### JSON export (version 2)
Adds `scaleReadings` array. `version` field bumped to 2. On export, writes `lastBackupAt` to profile.

### Share sheet
If `navigator.share` is available, "Share backup" button calls `navigator.share({ files: [jsonFile] })`. Falls back to download link.

### Last-backup warning
Export page reads `profile.lastBackupAt`. If null or more than 14 days ago, shows an amber warning banner.

### ICS file
`generateICS()` in `lib/export/ics.ts` outputs a VCALENDAR string with:
- Daily VEVENT for weight log (RRULE:FREQ=DAILY)
- Weekly VEVENT for waist (RRULE:FREQ=WEEKLY;BYDAY=SU)
- Bi-weekly VEVENT for limbs (RRULE:FREQ=WEEKLY;INTERVAL=2)
- Monthly VEVENT for full measurements (RRULE:FREQ=MONTHLY)
Start date = today. Downloaded as `body-tracker-reminders.ics`.

## Navigation Changes
Nav adds "Scale" link. Scale history page lists all readings with edit/delete.

## Settings Changes
Settings page adds "Primary body fat method" radio (skinfold / scale).

## Dashboard Changes
- SummaryCards: body fat card shows primary method value and label.
- BodyFatCard (new): shows both methods side by side when both exist; matched-pair diff; scale disclaimer (§4.12.7).
- DashboardCharts: body fat chart shows both series when scale data exists; noise band shaded if available.
