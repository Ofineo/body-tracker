import { db } from './index'
import type { Profile } from '@/types'
export const DEFAULT_PROFILE: Profile = { id:'profile', heightCm:180, age:47, startDate:new Date().toISOString().slice(0,10), targetBodyFatPct:12, targetWaistCm:null, recoveryTrackingEnabled:false, reminderTimeHH:null, reminderTimeMM:null, primaryBodyFatMethod:'skinfold', lastBackupAt:null }
export async function getProfile(): Promise<Profile|null> { return (await db.profile.get('profile')) ?? null }
export async function saveProfile(data: Partial<Profile>): Promise<void> {
  const existing = await getProfile()
  await db.profile.put({ ...DEFAULT_PROFILE, ...existing, ...data, id:'profile' })
}
