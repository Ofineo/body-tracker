import { db } from './index'
import type { TrainingSession, SavedExercise, MuscleGroup } from '@/types'
import { v4 as uuidv4 } from 'uuid'

export async function getAllSessions(): Promise<TrainingSession[]> {
  return db.trainingSessions.orderBy('date').reverse().toArray()
}

export async function getSession(id: string): Promise<TrainingSession | undefined> {
  return db.trainingSessions.get(id)
}

export async function saveSession(data: Omit<TrainingSession, 'id' | 'createdAt' | 'updatedAt'>): Promise<TrainingSession> {
  const now = new Date().toISOString()
  const session: TrainingSession = { ...data, id: uuidv4(), createdAt: now, updatedAt: now }
  await db.trainingSessions.add(session)
  return session
}

export async function updateSession(id: string, data: Partial<TrainingSession>): Promise<void> {
  await db.trainingSessions.update(id, { ...data, updatedAt: new Date().toISOString() })
}

export async function deleteSession(id: string): Promise<void> {
  await db.trainingSessions.delete(id)
}

export async function getAllExercises(): Promise<SavedExercise[]> {
  return db.savedExercises.orderBy('name').toArray()
}

export async function saveExercise(name: string, muscleGroup: MuscleGroup): Promise<SavedExercise> {
  const existing = await db.savedExercises.where('name').equalsIgnoreCase(name).first()
  if (existing) return existing
  const ex: SavedExercise = { id: uuidv4(), name, muscleGroup }
  await db.savedExercises.add(ex)
  return ex
}
