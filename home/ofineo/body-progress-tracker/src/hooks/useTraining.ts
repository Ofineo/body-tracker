'use client'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/lib/db'
import type { TrainingSession, SavedExercise } from '@/types'

export function useTrainingSessions(): TrainingSession[] {
  return useLiveQuery(() => db.trainingSessions.orderBy('date').reverse().toArray(), []) ?? []
}

export function useSavedExercises(): SavedExercise[] {
  return useLiveQuery(() => db.savedExercises.orderBy('name').toArray(), []) ?? []
}
