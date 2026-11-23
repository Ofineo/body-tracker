import Dexie, { type Table } from 'dexie'
import type { CheckIn, TrainingSession, SavedExercise, Profile } from '@/types'

export class AppDB extends Dexie {
  checkIns!: Table<CheckIn, string>
  trainingSessions!: Table<TrainingSession, string>
  savedExercises!: Table<SavedExercise, string>
  profile!: Table<Profile, string>

  constructor() {
    super('BodyProgressTracker')
    this.version(1).stores({
      checkIns: 'id, date',
      trainingSessions: 'id, date',
      savedExercises: 'id, name, muscleGroup',
      profile: 'id',
    })
  }
}

export const db = new AppDB()
