import { db } from '@/lib/db'

export async function exportCSV(): Promise<string> {
  const checkIns = await db.checkIns.orderBy('date').toArray()
  const headers = ['date','bodyWeightKg','waistCm','chestCm','hipsCm','thighLeftCm','thighRightCm','calfLeftCm','calfRightCm','upperArmRelaxedLeftCm','upperArmRelaxedRightCm','upperArmFlexedLeftCm','upperArmFlexedRightCm','neckCm','skinfoldChest1','skinfoldChest2','skinfoldChest3','skinfoldAbdomen1','skinfoldAbdomen2','skinfoldAbdomen3','skinfoldThigh1','skinfoldThigh2','skinfoldThigh3','skinfoldSumMm','bodyFatPct','fatMassKg','leanMassKg','waistToHeightRatio','sleepHours','sleepScore','rhr','notes']
  const rows = checkIns.map(c => [c.date,c.bodyWeightKg,c.waistCm,c.chestCm,c.hipsCm,c.thighLeftCm,c.thighRightCm,c.calfLeftCm,c.calfRightCm,c.upperArmRelaxedLeftCm,c.upperArmRelaxedRightCm,c.upperArmFlexedLeftCm,c.upperArmFlexedRightCm,c.neckCm,...c.skinfoldChest,...c.skinfoldAbdomen,...c.skinfoldThigh,c.skinfoldSumMm,c.bodyFatPct,c.fatMassKg,c.leanMassKg,c.waistToHeightRatio,c.sleepHours,c.sleepScore,c.rhr,`"${(c.notes??'').replace(/"/g,'""')}"`])
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
}
