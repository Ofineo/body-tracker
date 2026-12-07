import { db } from '@/lib/db'
import { saveProfile } from '@/lib/db/profile'
import type { CheckIn, TrainingSession, SavedExercise, Profile, ScaleReading } from '@/types'
export interface ExportData { version:number; exportedAt:string; profile:Profile|null; checkIns:CheckIn[]; trainingSessions:TrainingSession[]; savedExercises:SavedExercise[]; scaleReadings:ScaleReading[] }
export async function exportJSON(): Promise<string> {
  const [p,c,t,e,s] = await Promise.all([db.profile.get('profile'),db.checkIns.orderBy('date').toArray(),db.trainingSessions.orderBy('date').toArray(),db.savedExercises.toArray(),db.scaleReadings.orderBy('date').toArray()])
  const today = new Date().toISOString().slice(0,10)
  await saveProfile({ lastBackupAt: today })
  return JSON.stringify({ version:2, exportedAt:new Date().toISOString(), profile:p??null, checkIns:c, trainingSessions:t, savedExercises:e, scaleReadings:s }, null, 2)
}
export async function importJSON(raw: string): Promise<{added:number;replaced:number}> {
  const d: ExportData = JSON.parse(raw)
  let a=0, r=0
  await db.transaction('rw',[db.checkIns,db.trainingSessions,db.savedExercises,db.profile,db.scaleReadings],async()=>{
    for(const ci of d.checkIns??[]){ (await db.checkIns.get(ci.id))?r++:a++; await db.checkIns.put(ci) }
    for(const ts of d.trainingSessions??[]){ (await db.trainingSessions.get(ts.id))?r++:a++; await db.trainingSessions.put(ts) }
    for(const ex of d.savedExercises??[]) await db.savedExercises.put(ex)
    for(const sr of d.scaleReadings??[]){ (await db.scaleReadings.get(sr.id))?r++:a++; await db.scaleReadings.put(sr) }
    if(d.profile) await db.profile.put(d.profile)
  })
  return { added:a, replaced:r }
}
