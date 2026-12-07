import { db } from './index'
import type { ScaleReading } from '@/types'
import { v4 as uuidv4 } from 'uuid'

export async function getAllScaleReadings(): Promise<ScaleReading[]> {
  return db.scaleReadings.orderBy('date').reverse().toArray()
}
export async function getScaleReading(id: string): Promise<ScaleReading | undefined> {
  return db.scaleReadings.get(id)
}
export async function saveScaleReading(data: Omit<ScaleReading, 'id'|'createdAt'|'updatedAt'>): Promise<ScaleReading> {
  const now = new Date().toISOString()
  const record: ScaleReading = { ...data, id: uuidv4(), createdAt: now, updatedAt: now }
  await db.scaleReadings.add(record)
  return record
}
export async function updateScaleReading(id: string, data: Partial<ScaleReading>): Promise<void> {
  const existing = await db.scaleReadings.get(id)
  if (!existing) throw new Error('Scale reading not found')
  await db.scaleReadings.put({ ...existing, ...data, id, updatedAt: new Date().toISOString() })
}
export async function deleteScaleReading(id: string): Promise<void> {
  await db.scaleReadings.delete(id)
}
