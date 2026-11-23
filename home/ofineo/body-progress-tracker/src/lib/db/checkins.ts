import { db } from './index'
import type { CheckIn } from '@/types'
import { v4 as uuidv4 } from 'uuid'
import { calcCheckIn } from '@/lib/calc/bodyFat'
import { getProfile } from './profile'

export async function getAllCheckIns(): Promise<CheckIn[]> {
  return db.checkIns.orderBy('date').toArray()
}

export async function getCheckIn(id: string): Promise<CheckIn | undefined> {
  return db.checkIns.get(id)
}

export async function getCheckInByDate(date: string): Promise<CheckIn | undefined> {
  return db.checkIns.where('date').equals(date).first()
}

export async function saveCheckIn(data: Omit<CheckIn, 'id' | 'createdAt' | 'updatedAt' | 'skinfoldSumMm' | 'bodyFatPct' | 'fatMassKg' | 'leanMassKg' | 'waistToHeightRatio'>): Promise<CheckIn> {
  const now = new Date().toISOString()
  const calculated = calcCheckIn(data, data.ageAtCheckIn, data.heightCmAtCheckIn)
  const checkIn: CheckIn = { ...data, ...calculated, id: uuidv4(), createdAt: now, updatedAt: now }
  await db.checkIns.add(checkIn)
  return checkIn
}

export async function updateCheckIn(id: string, data: Partial<CheckIn>): Promise<void> {
  const existing = await db.checkIns.get(id)
  if (!existing) throw new Error('CheckIn not found')
  const merged = { ...existing, ...data }
  const calculated = calcCheckIn(merged, merged.ageAtCheckIn, merged.heightCmAtCheckIn)
  await db.checkIns.put({ ...merged, ...calculated, updatedAt: new Date().toISOString() })
}

export async function deleteCheckIn(id: string): Promise<void> {
  await db.checkIns.delete(id)
}

export async function upsertQuickLog(date: string, fields: {
  bodyWeightKg?: number | null
  sleepHours?: number | null
  sleepScore?: number | null
  rhr?: number | null
}): Promise<void> {
  const profile = await getProfile()
  const existing = await getCheckInByDate(date)
  if (existing) {
    await updateCheckIn(existing.id, fields)
  } else {
    const ageAtCheckIn = profile?.age ?? 47
    const heightCmAtCheckIn = profile?.heightCm ?? 180
    await saveCheckIn({
      date,
      bodyWeightKg: fields.bodyWeightKg ?? null,
      waistCm: null, chestCm: null, hipsCm: null,
      thighLeftCm: null, thighRightCm: null,
      calfLeftCm: null, calfRightCm: null,
      upperArmRelaxedLeftCm: null, upperArmRelaxedRightCm: null,
      upperArmFlexedLeftCm: null, upperArmFlexedRightCm: null,
      neckCm: null,
      skinfoldChest: [null, null, null],
      skinfoldAbdomen: [null, null, null],
      skinfoldThigh: [null, null, null],
      ageAtCheckIn, heightCmAtCheckIn,
      sleepHours: fields.sleepHours ?? null,
      sleepScore: fields.sleepScore ?? null,
      rhr: fields.rhr ?? null,
      sleepSource: 'manual', sleepScoreSource: 'manual', rhrSource: 'manual',
      notes: '',
    })
  }
}
