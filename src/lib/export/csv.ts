import { db } from '@/lib/db'
export async function exportCSV(): Promise<string> {
  const c = await db.checkIns.orderBy('date').toArray()
  const h = ['date','bodyWeightKg','waistCm','chestCm','hipsCm','thighLeftCm','thighRightCm','calfLeftCm','calfRightCm','upperArmRelaxedLeftCm','upperArmRelaxedRightCm','upperArmFlexedLeftCm','upperArmFlexedRightCm','neckCm','sc1','sc2','sc3','sa1','sa2','sa3','st1','st2','st3','skinfoldSumMm','bodyFatPct','fatMassKg','leanMassKg','waistToHeightRatio','sleepHours','sleepScore','rhr','notes']
  const rows = c.map(x=>[x.date,x.bodyWeightKg,x.waistCm,x.chestCm,x.hipsCm,x.thighLeftCm,x.thighRightCm,x.calfLeftCm,x.calfRightCm,x.upperArmRelaxedLeftCm,x.upperArmRelaxedRightCm,x.upperArmFlexedLeftCm,x.upperArmFlexedRightCm,x.neckCm,...x.skinfoldChest,...x.skinfoldAbdomen,...x.skinfoldThigh,x.skinfoldSumMm,x.bodyFatPct,x.fatMassKg,x.leanMassKg,x.waistToHeightRatio,x.sleepHours,x.sleepScore,x.rhr,`"${(x.notes??'').replace(/"/g,'""')}"`])

  const sh = ['date','time','bodyWeightKg','bodyFatPct','fatMassKg','leanMassKg','muscleMassKg','boneMassKg','bodyWaterPct','visceralFatRating','metabolicAge','isStandardReading','notes']
  const sr = await db.scaleReadings.orderBy('date').toArray()
  const srows = sr.map(x=>[x.date,x.time??'',x.bodyWeightKg??'',x.bodyFatPct??'',x.fatMassKg??'',x.leanMassKg??'',x.muscleMassKg??'',x.boneMassKg??'',x.bodyWaterPct??'',x.visceralFatRating??'',x.metabolicAge??'',x.isStandardReading?1:0,`"${(x.notes??'').replace(/"/g,'""')}"`])

  const checkinCsv = [h.join(','),...rows.map(x=>x.join(','))].join('\n')
  const scaleCsv = [sh.join(','),...srows.map(x=>x.join(','))].join('\n')
  return `# Check-ins\n${checkinCsv}\n\n# Scale readings\n${scaleCsv}`
}
