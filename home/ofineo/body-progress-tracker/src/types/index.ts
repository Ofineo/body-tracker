export type MuscleGroup =
  | 'chest' | 'back' | 'shoulders' | 'arms'
  | 'core' | 'quads' | 'hamstrings' | 'glutes' | 'calves'

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'chest','back','shoulders','arms','core','quads','hamstrings','glutes','calves',
]

export interface Profile {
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

export interface CheckIn {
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
  skinfoldChest: [number | null, number | null, number | null]
  skinfoldAbdomen: [number | null, number | null, number | null]
  skinfoldThigh: [number | null, number | null, number | null]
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

export interface SetEntry {
  reps: number | null
  loadKg: number | null
  tempo: string | null
  rpe: number | null
  e1rm: number | null
  isHardSet: boolean
}

export interface ExerciseEntry {
  exerciseId: string
  name: string
  muscleGroup: MuscleGroup
  sets: SetEntry[]
}

export interface TrainingSession {
  id: string
  date: string
  exercises: ExerciseEntry[]
  notes: string
  createdAt: string
  updatedAt: string
}

export interface SavedExercise {
  id: string
  name: string
  muscleGroup: MuscleGroup
}

export type ProgressStatus = 'Progressing' | 'Flat' | 'Losing strength' | 'Not enough data'
