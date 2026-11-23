import { db } from '@/lib/db'
import type { CheckIn, TrainingSession, SavedExercise, Profile } from '@/types'

export interface ExportData {
  version: number
  exportedAt: string
  profile: Profile | null
  checkIns: CheckIn[]
  trainingSessions: TrainingSession[]
  savedExercises: SavedExercise[]
}

export async function exportJSON(): Promise<string> {
  const [profile, checkIns, trainingSessions, savedExercises] = await Promise.all([
    db.profile.get('profile'),
    db.checkIns.orderBy('date').toArray(),
    db.trainingSessions.orderBy('date').toArray(),
    db.savedExercises.toArray(),
  ])
  return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), profile: profile ?? null, checkIns, trainingSessions, savedExercises }, null, 2)
}

export async function importJSON(jsonString: string): Promise<{ added: number; replaced: number }> {
  const data: ExportData = JSON.parse(jsonString)
  let added = 0, replaced = 0
  await db.transaction('rw', [db.checkIns, db.trainingSessions, db.savedExercises, db.profile], async () => {
    for (const ci of data.checkIns ?? []) { (await db.checkIns.get(ci.id)) ? replaced++ : added++; await db.checkIns.put(ci) }
    for (const ts of data.trainingSessions ?? []) { (await db.trainingSessions.get(ts.id)) ? replaced++ : added++; await db.trainingSessions.put(ts) }
    for (const ex of data.savedExercises ?? []) await db.savedExercises.put(ex)
    if (data.profile) await db.profile.put(data.profile)
  })
  return { added, replaced }
}
