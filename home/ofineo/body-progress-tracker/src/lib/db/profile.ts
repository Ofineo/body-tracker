import { db } from './index'
import type { Profile } from '@/types'

export const DEFAULT_PROFILE: Profile = {
  id: 'profile',
  heightCm: 180,
  age: 47,
  startDate: new Date().toISOString().slice(0, 10),
  targetBodyFatPct: 12,
  targetWaistCm: null,
  recoveryTrackingEnabled: false,
  reminderTimeHH: null,
  reminderTimeMM: null,
}

export async function getProfile(): Promise<Profile | null> {
  const p = await db.profile.get('profile')
  return p ?? null
}

export async function saveProfile(data: Partial<Profile>): Promise<void> {
  const existing = await getProfile()
  const merged: Profile = { ...DEFAULT_PROFILE, ...existing, ...data, id: 'profile' }
  await db.profile.put(merged)
}
