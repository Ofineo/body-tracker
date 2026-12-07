# Design Document — Body Progress Tracker
## Overview
A single-user Progressive Web App built with **Next.js 14 (App Router)**, deployed as a fully static export so it runs entirely in the browser. All data lives in **IndexedDB** via **Dexie.js**. No server, no account, no external requests after the first load.
---
## Tech Stack
| Concern | Choice | Reason |
|---|---|---|
| Framework | Next.js 14, App Router, static export | File-based routing, React Server Components where useful, easy PWA setup |
| Styling | Tailwind CSS | Utility-first, good dark-mode support, WCAG contrast helpers |
| Data store | Dexie.js (IndexedDB) | Typed wrapper, versioned migrations, works offline, no WASM overhead |
| Charts | Recharts | React-native, accessible, composable |
| Forms | React Hook Form + Zod | Schema validation, good error UX |
| PWA | next-pwa | Service worker + manifest generation |
| Date maths | date-fns | Lightweight, tree-shakeable |
---
## Application Structure
```
src/
  app/
    layout.tsx
    page.tsx                  # Home / Dashboard
    check-in/
      page.tsx
      [id]/edit/page.tsx
    training/
      page.tsx
      new/page.tsx
      [id]/edit/page.tsx
    history/page.tsx
    settings/page.tsx
    export/page.tsx
  components/
    dashboard/
      SummaryCards.tsx
      RecoveryCard.tsx
      MuscleFocusPanel.tsx
      GoalSection.tsx
      StatusCard.tsx
      DashboardCharts.tsx
      LimbSiteChart.tsx
      E1RMChart.tsx
    forms/
      CheckInForm.tsx
      QuickLog.tsx
      TrainingSessionForm.tsx
    history/
      CheckInTable.tsx
    shared/
      ConfirmDialog.tsx
      RangeWarningDialog.tsx
      DueTodayList.tsx
      Disclaimer.tsx
      Nav.tsx
  lib/
    db/
      index.ts                # Dexie instance + schema
      checkins.ts
      training.ts
      profile.ts
    calc/
      bodyFat.ts
      trends.ts
      leanMuscle.ts
      muscleFocus.ts
      progressStatus.ts
      recovery.ts
      e1rm.ts
    export/
      csv.ts
      json.ts
    reminders/
      schedule.ts
      notifications.ts
  hooks/
    useProfile.ts
    useCheckIns.ts
    useTraining.ts
    useDashboard.ts
    useRecovery.ts
  types/
    index.ts
```
---
## Data Model
### Profile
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
}
```
### CheckIn
```ts
interface CheckIn {
  id: string
  date: string
  bodyWeightKg: number | null
  waistCm: number | null
  chestCm: number | null
  hipsCm: number | null
  thighLeftCm: number | null
  thighRightCm: number | null
  calfLeftCm: number | null
  calfRightCm: number | null
  upperArmRelaxedLeftCm: number | null
  upperArmRelaxedRightCm: number | null
  upperArmFlexedLeftCm: number | null
  upperArmFlexedRightCm: number | null
  neckCm: number | null
  skinfoldChest: [number|null, number|null, number|null]
  skinfoldAbdomen: [number|null, number|null, number|null]
  skinfoldThigh: [number|null, number|null, number|null]
  skinfoldSumMm: number | null
  bodyFatPct: number | null
  fatMassKg: number | null
  leanMassKg: number | null
  waistToHeightRatio: number | null
  ageAtCheckIn: number
  heightCmAtCheckIn: number
  sleepHours: number | null
  sleepScore: number | null
  rhr: number | null
  sleepSource: 'manual' | 'imported'
  sleepScoreSource: 'manual' | 'imported'
  rhrSource: 'manual' | 'imported'
  notes: string
  createdAt: string
  updatedAt: string
}
```
### TrainingSession
```ts
interface TrainingSession {
  id: string
  date: string
  exercises: ExerciseEntry[]
  notes: string
  createdAt: string
  updatedAt: string
}
interface ExerciseEntry {
  exerciseId: string
  name: string
  muscleGroup: MuscleGroup
  sets: SetEntry[]
}
interface SetEntry {
  reps: number | null
  loadKg: number | null
  tempo: string | null
  rpe: number | null
  e1rm: number | null
  isHardSet: boolean
}
```
### SavedExercise
```ts
interface SavedExercise {
  id: string
  name: string
  muscleGroup: MuscleGroup
}
type MuscleGroup =
  | 'chest' | 'back' | 'shoulders' | 'arms'
  | 'core' | 'quads' | 'hamstrings' | 'glutes' | 'calves'
```
---
## PWA and Offline
- `next-pwa` generates a service worker caching all static assets.
- All data via Dexie (IndexedDB) — fully functional offline.
- Manifest sets `display: standalone`.
## Notifications
- Daily reminder uses the browser Notification API via `setTimeout`.
- Permission is requested when the user sets a reminder time in Settings.
- `AppShell` reschedules the reminder on every page load from the saved profile.
- Status (granted / denied / unsupported) is shown inline in Settings.
## Accessibility
- WCAG 2.1 AA contrast throughout.
- All inputs have associated labels.
- Charts include text summaries.
- Tab order follows body measurement order top-to-bottom.
