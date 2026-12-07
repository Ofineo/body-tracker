# Requirements Document — v1.2
## Introduction
A single-user web app for logging body measurements, training data, recovery data, and smart-scale readings. The app calculates body composition metrics automatically and displays progress on a dashboard. It highlights body areas that are lagging so the user can adjust training focus. The user enters numbers only; the app performs all calculations.
The app is for personal tracking, not medical diagnosis. A disclaimer is shown on the dashboard and in help text.
The app targets a single adult male (default: age 47, height 180 cm). Units are metric only in v1. Sex is fixed to male for the body fat formulas in v1. All data is stored locally in the browser; no data is ever sent to a third-party service.
## Glossary
- **System**: The Body Progress Tracker web application.
- **Check_In**: A dated record of one or more measurements, body weight, recovery data, and optional training notes.
- **Body_Weight**: Morning weight in kg, recorded after using the toilet and before eating.
- **Skinfold_Sum**: The sum in mm of chest, abdomen, and thigh skinfold measurements.
- **Body_Fat_Pct_Skinfold**: Body fat percentage estimated from the Jackson-Pollock 3-site formula for men.
- **Body_Fat_Pct_Scale**: Body fat percentage reported directly by a smart scale (bioelectrical impedance).
- **Scale_Reading**: A dated record of values output by a smart scale (see §4.11.1).
- **Standard_Reading**: The first scale reading of the day, taken fasted, before exercise.
- **Lean_Mass**: Body weight minus fat mass.
- **Weekly_Average**: The mean of all weight entries in a Monday-to-Sunday week.
- **Site**: A measurement location — waist, chest, hips, thigh, calf, upper arm, or neck.
- **Lagging_Site**: A site whose change is below the threshold defined in the Muscle Focus requirement.
- **Trend**: A change over a set window of 2, 4, or 8 weeks.
- **Training_Session**: One logged home workout containing exercises, sets, reps, load or tempo, and RPE.
- **Sleep_Hours**: Total time asleep the previous night, in hours.
- **Sleep_Score**: An optional 0–100 score from the user's watch or app, not interpreted across devices.
- **RHR**: Morning resting heart rate in beats per minute (bpm).
- **Recovery_Baseline**: The user's own 28-day rolling average of Sleep_Hours or RHR.
- **e1RM**: Estimated one-rep maximum — load × (1 + reps / 30).
- **Hard_Set**: A training set with RPE ≥ 7, or any set where RPE is not recorded.
- **Quick_Log**: A lightweight entry point on the home screen for logging weight, scale reading, and recovery values.
- **PWA**: Progressive Web App — installable and usable offline after the first load.
- **Noise_Band**: The ±1 SD band around the 28-day rolling mean of Body_Fat_Pct_Scale, used to suppress noise in trend display.
---
## Requirement 1: Profile and Settings
**User Story:** As a user, I want to set my height, age, and start date once, so that all calculations use the correct values without re-entering them every time.
### Acceptance Criteria
1. WHEN the app opens for the first time, THE System SHALL prompt the user to enter height (cm), age (years), and a start date before showing the dashboard.
2. THE System SHALL default height to 180 cm and age to 47 years, and allow the user to change both values at any time from the settings screen.
3. WHEN the user changes their age in settings, THE System SHALL recalculate all historical Body_Fat_Pct_Skinfold values using the age the user was at each Check_In date.
4. THE System SHALL store all profile settings in browser local storage and SHALL NOT transmit them to any external service.
5. THE System SHALL allow the user to set a **primary body fat method** (skinfold or scale) in settings; default is skinfold.
---
## Requirement 2: Check-In Entry
**User Story:** As a user, I want to enter all my numbers for a check-in on one screen, so that logging a full set of measurements takes under two minutes.
### Acceptance Criteria
1. THE System SHALL provide a check-in form with the following fields: date (defaults to today), Body_Weight (kg), waist/chest/hips/thigh left and right/calf left and right/upper arm relaxed and flexed left and right/neck (all in cm), skinfold chest/abdomen/thigh (mm, up to 3 readings each), Sleep_Hours, Sleep_Score (0–100), RHR (bpm), and notes (up to 500 characters).
2. Every field on the check-in form SHALL be optional, so the user can save an entry with only one value filled in.
3. THE System SHALL accept decimal values entered with either a dot or a comma as the decimal separator.
4. WHEN a value is outside a plausible range, THE System SHALL show a warning and require the user to confirm before saving. Plausible ranges: Body_Weight 40–200 kg, waist 50–150 cm, skinfold 2–60 mm, Sleep_Hours 2–14, Sleep_Score 0–100, RHR 30–120 bpm.
5. WHEN the user enters three skinfold readings for a site, THE System SHALL use the median of the three values for that site.
6. THE System SHALL allow the user to edit or delete any past Check_In, and SHALL require a confirmation step before deleting.
7. THE System SHALL optionally pre-fill non-recovery fields with the most recent saved values for fields the user has not changed. Recovery fields (Sleep_Hours, Sleep_Score, RHR) SHALL NOT be pre-filled.
8. THE System SHALL record for each recovery value (Sleep_Hours, Sleep_Score, RHR) whether it was entered manually or imported.
9. THE check-in form SHALL include a link to open the Scale Reading form so the user can log scale data as part of the same session.
---
## Requirement 3: Quick Log
**User Story:** As a user, I want to log my weight and optionally my sleep and resting heart rate in a few seconds most mornings, so I stay consistent without extra work.
### Acceptance Criteria
1. THE System SHALL provide a Quick_Log on the home screen with fields for Body_Weight, Sleep_Hours, Sleep_Score, and RHR.
2. WHEN a Body_Weight is submitted via Quick_Log for a date that already has a Body_Weight entry, THE System SHALL replace the existing value after the user confirms.
3. WHEN Sleep_Hours or RHR is submitted via Quick_Log for a date that already has a value for that field, THE System SHALL replace the existing value after the user confirms.
4. THE System SHALL allow the user to submit Sleep_Hours, Sleep_Score, or RHR via Quick_Log without entering a Body_Weight.
5. THE Quick_Log SHALL include a "Log scale reading" link that opens the Scale Reading form for today.
---
## Requirement 4: Training Log
**User Story:** As a user, I want to log my home workouts, so I can see strength progress alongside body changes.
### Acceptance Criteria
1. THE System SHALL let the user add a Training_Session with a date, a list of exercises, and for each exercise: sets with reps, load (kg, optional), tempo (optional), and RPE (optional, 1–10).
2. THE System SHALL let the user save an exercise name and reuse it in future Training_Sessions.
3. THE System SHALL show a history of Training_Sessions and, for each exercise, the best set defined as the highest e1RM when both load and reps are given.
4. THE System SHALL record the number of Training_Sessions per week and flag weeks with fewer than 3 or more than 6 sessions.
---
## Requirement 4.11: Scale Reading Entry
**User Story:** As a user, I want to log scale readings separately from check-ins, so I can record smart-scale output without it being mixed up with manually measured data.
### Acceptance Criteria
#### 4.11.1 — Scale Reading Fields
A Scale_Reading record SHALL store: id, date, time (HH:MM, optional), bodyWeightKg, bodyFatPct (%), fatMassKg, leanMassKg, muscleMassKg (optional), boneMassKg (optional), bodyWaterPct (optional), visceralFatRating (optional, integer), metabolicAge (optional, integer), isStandardReading (boolean, see §4.12.1), notes (up to 200 chars), createdAt, updatedAt.
#### 4.11.2 — Entry Form
THE System SHALL provide a Scale Reading form reachable from: the Quick_Log "Log scale reading" link, the Check-In form link, and the Scale history page. The form SHALL default date to today, default isStandardReading to true, and allow the user to change any field.
#### 4.11.3 — Validation
Plausible ranges for scale fields: bodyWeightKg 40–200 kg, bodyFatPct 3–60%, fatMassKg 2–100 kg, leanMassKg 20–150 kg, muscleMassKg 10–120 kg, bodyWaterPct 30–80%. WHEN a value is outside range, THE System SHALL warn and require confirmation.
#### 4.11.4 — Scale History
THE System SHALL provide a Scale history page listing all Scale_Readings sorted by date descending, with edit and delete actions and a confirmation step before delete.
---
## Requirement 4.12: Scale Calculations and Accuracy Rules
**User Story:** As a user, I want the app to compare scale and skinfold body fat intelligently, so I understand what the numbers mean without interpreting them myself.
### Acceptance Criteria
#### 4.12.1 — Standard-Reading Rule
THE System SHALL mark a Scale_Reading as a Standard_Reading only when isStandardReading is true (set by the user). Only Standard_Readings SHALL be used in body fat trend calculations.
#### 4.12.2 — 7-Day Scale Body Fat Average
THE System SHALL calculate a 7-day rolling average of Body_Fat_Pct_Scale using only Standard_Readings, displayed when at least 3 Standard_Readings exist in the preceding 7 days.
#### 4.12.3 — 28-Day Noise Band
THE System SHALL calculate the 28-day rolling mean and ±1 SD of Body_Fat_Pct_Scale from Standard_Readings. WHEN at least 14 Standard_Readings exist in the 28-day window, THE System SHALL display a shaded noise band on the body fat chart.
#### 4.12.4 — Matched-Pair Difference
WHEN both Body_Fat_Pct_Skinfold and Body_Fat_Pct_Scale exist for dates within 1 day of each other, THE System SHALL calculate and display the difference (skinfold minus scale) as a matched-pair comparison. THE System SHALL note that the two methods have different error sources.
#### 4.12.5 — Lean-Mass Cross-Check
WHEN both a Scale_Reading and a Check_In exist within 1 day, THE System SHALL compare lean mass from the scale with lean mass calculated from skinfold. IF the two values differ by more than 2 kg, THE System SHALL display a neutral note that the methods disagree.
#### 4.12.6 — Left-Right Segment Difference
IF the scale reports separate left/right segment values (optional fields), THE System SHALL flag a difference greater than 10% between left and right as a neutral observation. (These fields are reserved for future scale models; display is optional in v1.2.)
#### 4.12.7 — Disclaimer
THE dashboard body fat card SHALL display: "Scale BF% has higher day-to-day variability than skinfold. Trends over 4+ weeks matter more than single readings. Both methods carry ±3–5% error."
---
## Requirement 5: Body Fat Calculation
**User Story:** As a user, I want the app to calculate my body fat automatically from my skinfold measurements, so I do not need to do the arithmetic myself.
### Acceptance Criteria
1. THE System SHALL calculate the Skinfold_Sum S = chest + abdomen + thigh (all in mm).
2. THE System SHALL calculate body density: BD = 1.10938 − 0.0008267 × S + 0.0000016 × S² − 0.0002574 × A, where A is the user's age in years at the Check_In date.
3. THE System SHALL calculate Body_Fat_Pct_Skinfold = (4.95 / BD − 4.50) × 100.
4. IF any of the three skinfold values is missing, THE System SHALL display Body_Fat_Pct_Skinfold as "not available" and SHALL NOT estimate it.
5. THE System SHALL display Body_Fat_Pct_Skinfold to one decimal place.
6. THE System SHALL calculate fat mass = Body_Weight × Body_Fat_Pct_Skinfold / 100.
7. THE System SHALL calculate Lean_Mass (skinfold) = Body_Weight − fat mass.
8. THE System SHALL calculate waist-to-height ratio = waist / height.
9. All body fat calculation functions SHALL be pure and deterministic: same inputs always produce same outputs.
---
## Requirement 6: Trends and Averages
**User Story:** As a user, I want the app to show how my measurements are changing over time, so I can see whether I am making progress.
### Acceptance Criteria
1. THE System SHALL calculate the 7-day average Body_Weight and display it for each day that has at least 3 weight entries in the preceding 7 days.
2. THE System SHALL calculate the change in each Site measurement over 2, 4, and 8 weeks, using the nearest Check_In at or before each window start date.
3. THE System SHALL calculate the weekly rate of change for Body_Weight (kg/week) and waist (cm/week).
4. THE System SHALL calculate the 7-day rolling average of Body_Fat_Pct_Scale (Standard_Readings only) when at least 3 readings exist in the window.
5. THE System SHALL calculate the 28-day rolling mean and ±1 SD of Body_Fat_Pct_Scale when at least 14 Standard_Readings exist in the window.
---
## Requirement 7: Lean-Muscle Indicator
**User Story:** As a user, I want to know whether I am holding or losing muscle at each site while my waist changes, so I can adjust my training.
### Acceptance Criteria
1. THE System SHALL compare the change in each limb Site (thigh, calf, upper arm) with the change in waist over the same measurement window.
2. WHEN waist decreases and a limb Site measurement stays the same or increases over the same window, THE System SHALL mark that Site as "holding muscle."
3. WHEN waist decreases and a limb Site measurement decreases by more than 1 cm over the same window, THE System SHALL mark that Site as "losing size" and display a warning.
4. WHEN a scale lean-mass cross-check (§4.12.5) flags a disagreement of more than 2 kg, THE System SHALL include that as a neutral note in the lean-muscle indicator section.
---
## Requirement 8: Muscle Focus Panel
**User Story:** As a user, I want to see which muscle groups need more attention this week, so I can prioritise my training without guessing.
### Acceptance Criteria
1. THE System SHALL identify a Site as a Lagging_Site when, over the last 8 weeks, its size change is less than +0.5 cm and the training log shows fewer than 2 Training_Sessions per week that include that muscle group.
2. THE System SHALL allow the user to assign each exercise to a muscle group (chest, back, shoulders, arms, core, quads, hamstrings, glutes, calves) when naming the exercise, with suggestions shown by the System.
3. THE System SHALL compute a weekly volume score per muscle group as the count of Hard_Sets in the last 7 days for that group.
4. THE System SHALL show a Muscle Focus panel listing: muscle groups with low volume (fewer than 6 Hard_Sets per week), muscle groups with Lagging_Site changes, and balance gaps where upper body volume exceeds lower body volume by more than 1.5× or chest sets exceed back sets by more than 1.5×.
5. THE System SHALL present all Muscle Focus observations as neutral statements and SHALL NOT prescribe specific exercises or diets.
---
## Requirement 9: Progress Status
**User Story:** As a user, I want a plain-language summary of whether I am progressing, so I know what to focus on without interpreting all the numbers myself.
### Acceptance Criteria
1. THE System SHALL assign the status "Progressing" when waist is down at least 0.5 cm or Body_Fat_Pct (primary method) is down at least 0.5% over the last 4 weeks, and strength (best e1RM on key lifts) is stable or increasing.
2. THE System SHALL assign the status "Flat" when neither waist nor Body_Fat_Pct has changed by at least 0.5 cm or 0.5% over the last 3 weeks.
3. THE System SHALL assign the status "Losing strength" when e1RM is down for two consecutive 4-week windows.
4. THE System SHALL show one plain-language suggestion for each status.
5. WHEN the status is "Losing strength" and a recovery flag from Requirement 10 is active in the same period, THE System SHALL include the recovery flag in the suggestion as possible context.
---
## Requirement 10: Recovery Indicators
**User Story:** As a user, I want to see my sleep and resting heart rate trends next to my training, so I can tell when poor recovery may be holding back progress.
### Acceptance Criteria
1. THE System SHALL calculate 7-day averages of Sleep_Hours, Sleep_Score, and RHR, and display them for each week that has at least 3 recovery entries in the last 7 days.
2. THE System SHALL calculate the Recovery_Baseline for Sleep_Hours and RHR as the 28-day rolling average, once at least 14 entries exist in that 28-day window.
3. WHEN the 7-day average Sleep_Hours is below 7, THE System SHALL show the flag "Sleep below 7 h."
4. WHEN RHR is at least 5 bpm above the Recovery_Baseline for 3 consecutive days that have entries, THE System SHALL show the flag "Resting heart rate elevated."
5. WHEN a recovery flag is active, THE System SHALL display it in the Muscle Focus panel as a neutral observation.
6. THE System SHALL display the weekly average Sleep_Hours alongside weekly training volume so the user can compare them visually, and SHALL NOT assert a causal relationship between them.
7. IF fewer than 3 recovery entries exist in a given week, THE System SHALL display "not enough data" for that week's recovery summary.
8. THE System SHALL NOT interpret recovery values as indicators of health or medical conditions and SHALL NOT provide medical advice about sleep or heart rate.
---
## Requirement 11: Dashboard
**User Story:** As a user, I want one screen that shows my progress and what needs attention, so I can decide what to do this week.
### Acceptance Criteria
1. THE Dashboard SHALL display summary cards for: current Body_Weight (7-day average), current waist, current Body_Fat_Pct (primary method) with a ±3.5% estimate range (skinfold) or ±3–5% (scale), Lean_Mass, and overall progress status.
2. THE Dashboard SHALL display a Recovery card showing 7-day average Sleep_Hours, 7-day average RHR, and any active recovery flags. IF no recovery data has been logged, the Recovery card SHALL be hidden or show a prompt to start logging sleep and RHR.
3. THE Dashboard SHALL display the following charts, each with a user-selectable range of 4 weeks, 8 weeks, 6 months, or all time: Body_Weight with 7-day average line; waist and Body_Fat_Pct (primary method) over time; Body_Fat_Pct for both skinfold and scale on one chart when both exist, with the 28-day noise band shaded; Lean_Mass over time; limb Site sizes over time with one line per Site and a toggle to show or hide each line; weekly training volume by muscle group as a stacked bar; e1RM over time for each exercise the user selects; Sleep_Hours and RHR over time with the 28-day Recovery_Baseline shown as a reference line.
4. THE Dashboard SHALL display the Muscle Focus panel below the summary cards.
5. THE Dashboard SHALL display a Goal section with: target Body_Fat_Pct (default 12%), target waist entered by the user, and an estimated date to reach the target using the 8-week rate of change. IF the rate of change is zero or negative, THE System SHALL display "not enough data" instead of a date.
6. THE Dashboard SHALL display a progress bar toward the target Body_Fat_Pct, measured from the Body_Fat_Pct at the first Check_In to the target.
7. THE Dashboard SHALL display a Status card with the overall progress status, the reason in one sentence, and one suggested adjustment.
8. THE Dashboard SHALL display the disclaimer: "Estimates for personal tracking only. Not medical advice. Scale BF% has higher day-to-day variability than skinfold. Trends over 4+ weeks matter more than single readings. Both methods carry ±3–5% error."
9. WHEN no Check_Ins exist, THE Dashboard SHALL display an empty state that explains how to log the first Check_In.
---
## Requirement 12: History View
**User Story:** As a user, I want to review and correct past entries, so my trends stay accurate.
### Acceptance Criteria
1. THE System SHALL provide a table of all Check_Ins, sortable by date, displaying Body_Fat_Pct, Lean_Mass, waist, Sleep_Hours, and RHR for each entry.
2. THE System SHALL allow the user to edit or delete any Check_In, and SHALL recalculate all derived values for dates affected by the change.
3. WHEN no Check_In exists for more than 14 consecutive days, THE System SHALL display a warning.
---
## Requirement 13: Measurement Reminders
**User Story:** As a user, I want reminders for my measurement schedule, so I don't skip check-ins.
### Acceptance Criteria
1. THE System SHALL show a "due today" list on the home screen based on the following schedule: daily Body_Weight, waist every Sunday, limbs and chest every 2 weeks, full measurements and body fat every 4 weeks.
2. THE "due today" list SHALL include a daily item for Sleep_Hours and RHR only if recovery tracking is enabled in settings.
3. WHERE the browser supports notifications, THE System SHALL send an optional daily reminder at a time chosen by the user.
4. THE System SHALL generate a downloadable `.ics` calendar file containing recurring reminder events for the measurement schedule, so the user can import it into any calendar app.
---
## Requirement 14: Export and Backup
**User Story:** As a user, I want to back up and restore my data, so I don't lose it if I switch devices.
### Acceptance Criteria
1. THE System SHALL export all data including recovery data and scale readings as a JSON backup file, and all check-in data as a CSV file.
2. THE System SHALL import a previously exported JSON backup, and SHALL show how many records will be added or replaced before the user confirms.
3. THE System SHALL store photos only if the user uploads them, and SHALL keep them on the device.
4. THE System SHALL include a source field (manual or imported) for each recovery value in the data model.
5. WHEN the Web Share API is available (Android, iOS), THE System SHALL offer a "Share backup" button that invokes the native share sheet with the JSON file.
6. THE System SHALL display the date of the last backup on the export page and SHALL show a warning if no backup has been taken in the last 14 days.
---
## Requirement 15: Data Model and Storage
**User Story:** As a user, I want my data stored locally and kept intact across app updates, so I never lose historical entries.
### Acceptance Criteria
1. Each Check_In record SHALL store: id, date, all raw measurements, skinfold readings, notes, the age and height values used, the calculated values (Body_Fat_Pct_Skinfold, fat mass, Lean_Mass, waist-to-height ratio), Sleep_Hours, Sleep_Score, RHR, and a source field for each recovery value.
2. Each Scale_Reading record SHALL store all fields listed in §4.11.1.
3. Each Training_Session record SHALL store: id, date, exercises with assigned muscle group, sets, reps, load, tempo, RPE, and e1RM.
4. THE System SHALL use IndexedDB for all local data storage.
5. THE System SHALL version the data schema so that future changes can migrate existing data without loss. THE System SHALL keep a copy of any data touched by a migration until the migration is confirmed complete.
6. All calculations SHALL be deterministic: the same inputs SHALL always produce the same outputs.
7. Profile SHALL include: primaryBodyFatMethod ('skinfold'|'scale'), lastBackupAt (ISO date string or null).
---
## Requirement 16: PWA and Phone Use
**User Story:** As a user, I want to install the app on my phone and use it offline, so it works like a native app every morning.
### Acceptance Criteria
1. THE System SHALL include a valid Web App Manifest (`manifest.json`) with name, short_name, icons (192×192 and 512×512), theme_color, background_color, display: standalone, and start_url pointing to the Quick_Log (home) page.
2. THE System SHALL register a service worker that caches all app shell assets on install and serves them from cache when offline.
3. WHEN a new version is available, THE System SHALL notify the user and wait for their confirmation before activating the new service worker, to avoid breaking an in-progress form session.
4. WHEN the `beforeinstallprompt` event fires (Android Chrome), THE System SHALL show an "Install app" button that triggers the native install prompt.
5. THE System SHALL show static "Add to Home Screen" instructions for iOS Safari (detected by user-agent), dismissible and not shown again once dismissed.
6. THE System SHALL request `navigator.storage.persist()` on first launch and display a neutral note if persistence is not granted.
7. THE System SHALL save form drafts to localStorage so that an accidental close or navigation does not lose entered data. Drafts SHALL be restored when the user returns to the same form.
8. THE Quick_Log SHALL be the start page (start_url "/").
9. THE System SHALL function offline after the first load; all entry forms, history, and dashboard SHALL work without a network connection.
---
## Requirement 17: Performance, Accessibility
**User Story:** As a user, I want the app to be fast, accessible, and available offline, so I can use it reliably every morning on any device.
### Acceptance Criteria
1. THE Dashboard SHALL load within 2 seconds when the data store contains 5 years of daily weight and recovery entries and 500 Check_Ins.
2. All entry forms SHALL be usable on a phone screen and a desktop browser. Tab order SHALL follow body measurement order from top to bottom, with the recovery section appearing first in the Quick_Log.
3. THE System SHALL meet WCAG 2.1 AA requirements for colour contrast, keyboard navigation, and form labels. All charts SHALL have text summaries.
4. THE System SHALL require no user account. No data SHALL leave the device unless the user explicitly exports it. THE System SHALL include no analytics or third-party scripts that collect personal data. Sleep and heart rate data SHALL be treated as sensitive health data subject to the same rules.
5. Data SHALL be saved immediately when the user submits a form. WHEN a save fails, THE System SHALL display an error message and SHALL retain the form contents.
6. THE System SHALL support the latest two versions of Chrome, Edge, Firefox, and Safari.
---
## Section 8: Test Cases
### Cases 1–13 (v1.0/v1.1 — must still pass)
1. Body fat calc: S=50, age=40 → BD≈1.08153, BF%≈7.2%
2. Body fat calc: S=80, age=47 → BD≈1.06440, BF%≈15.5%
3. Body fat median: readings [12,14,13] → median=13
4. Body fat median: readings [null,14,null] → median=14 (1 reading used)
5. Body fat median: readings [null,null,null] → result null
6. 7-day weight avg: 3+ entries in window → returns mean rounded to 2dp
7. 7-day weight avg: 2 entries in window → returns null
8. Recovery baseline: 14+ entries in 28 days → returns mean
9. Recovery baseline: 13 entries in 28 days → returns null
10. RHR elevated: 3 consecutive days ≥ baseline+5 → flag true
11. RHR elevated: 2 consecutive days then gap → flag false
12. Progress status: waist down 0.6 cm in 4 weeks → "Progressing"
13. Progress status: no change in 3 weeks → "Flat"
### Cases 14–25 (v1.2 new)
14. Standard-reading filter: 5 readings, 2 non-standard → 7-day avg uses only 3 standard
15. Scale 7-day avg: fewer than 3 standard readings in window → returns null
16. Scale 28-day noise band: 14+ standard readings → mean and SD computed, band = mean±SD
17. Scale 28-day noise band: 13 standard readings → returns null (not enough data)
18. Matched-pair diff: skinfold BF% 18.0, scale BF% 20.5 same day → diff = -2.5 (skinfold minus scale)
19. Matched-pair diff: nearest readings are 2 days apart → no pair formed (must be within 1 day)
20. Lean-mass cross-check: scale lean=72 kg, skinfold lean=69 kg → disagreement note shown (>2 kg diff)
21. Lean-mass cross-check: scale lean=72 kg, skinfold lean=70.5 kg → no note (≤2 kg diff)
22. Scale form validation: bodyFatPct=65 → warning shown before save
23. Scale form validation: bodyFatPct=20 → no warning
24. ICS file: generated file contains VCALENDAR wrapper and at least one VEVENT
25. Last-backup warning: lastBackupAt is 15 days ago → warning shown; lastBackupAt today → no warning
---
## Section 9: Open Questions and Defaults Used in v1.2
- **Calendar reminders**: implemented as a downloadable `.ics` file (static HTTPS hosting assumed, no push relay built).
- **Hosting**: static HTTPS hosting assumed; no server-side component built.
- **Scale direct connection**: not built. Web Bluetooth not used.
- **Screenshot reading**: not built (optional item, not requested).
- **CSV import**: not built (optional item, not requested).
- **Push relay**: not built (optional item, not requested).
- **Left/right segment fields**: reserved in the data model; display is a stub in v1.2.
- **Primary body fat method default**: skinfold.
- **Service worker update strategy**: show a "New version available — reload?" banner; activate on user confirmation only.
- **Persistent storage**: request `navigator.storage.persist()` on first launch; show a one-line neutral note if not granted.
- **iOS install prompt**: shown once, stored in localStorage; dismissed state persists.
