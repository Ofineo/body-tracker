import Dexie, { type Table } from 'dexie'
import type { CheckIn, TrainingSession, SavedExercise, Profile, ScaleReading } from '@/types'
export class AppDB extends Dexie {
  checkIns!: Table<CheckIn,string>; trainingSessions!: Table<TrainingSession,string>
  savedExercises!: Table<SavedExercise,string>; profile!: Table<Profile,string>
  scaleReadings!: Table<ScaleReading,string>
  constructor() {
    super('BodyProgressTracker')
    this.version(1).stores({ checkIns:'id,date', trainingSessions:'id,date', savedExercises:'id,name,muscleGroup', profile:'id' })
    this.version(2).stores({ checkIns:'id,date', trainingSessions:'id,date', savedExercises:'id,name,muscleGroup', profile:'id', scaleReadings:'id,date' })
  }
}
export const db = new AppDB()
