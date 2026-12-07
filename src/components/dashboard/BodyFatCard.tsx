'use client'
import type { CheckIn, ScaleReading, Profile } from '@/types'
import { format } from 'date-fns'
import { nearestAtOrBefore } from '@/lib/calc/trends'
import { sevenDayAvgScaleBF, matchedPairDiff, leanMassCrossCheck } from '@/lib/calc/scaleBF'

export default function BodyFatCard({ checkIns, scaleReadings, profile }: { checkIns: CheckIn[]; scaleReadings: ScaleReading[]; profile: Profile }) {
  const today = format(new Date(), 'yyyy-MM-dd')
  const latestCI = nearestAtOrBefore(checkIns, today)
  const skinfoldBF = latestCI?.bodyFatPct ?? null
  const scaleBFAvg = sevenDayAvgScaleBF(scaleReadings, today)
  const latestScale = scaleReadings.filter(r => r.bodyFatPct !== null).sort((a, b) => b.date.localeCompare(a.date))[0]
  const scaleBF = latestScale?.bodyFatPct ?? null
  const pairDiff = matchedPairDiff(checkIns, scaleReadings, today)
  const crossCheck = leanMassCrossCheck(checkIns, scaleReadings, today)
  if (skinfoldBF === null && scaleBF === null) return null
  return (
    <div className="card space-y-3">
      <h2 className="font-semibold text-sm text-gray-500 uppercase tracking-wide">Body Fat</h2>
      <div className="flex gap-6 flex-wrap">
        {skinfoldBF !== null && <div><span className="text-xs text-gray-500 block">Skinfold (JP3)</span><span className="text-2xl font-bold">{skinfoldBF}%</span><span className="text-xs text-gray-400 block">±3.5% estimate</span></div>}
        {scaleBF !== null && <div><span className="text-xs text-gray-500 block">Scale BIA {scaleBFAvg !== null ? '(7-day avg)' : '(last reading)'}</span><span className="text-2xl font-bold">{scaleBFAvg ?? scaleBF}%</span><span className="text-xs text-gray-400 block">±3–5% estimate</span></div>}
      </div>
      {pairDiff !== null && <p className="text-sm text-gray-600">Method difference: skinfold is <span className="font-medium">{Math.abs(pairDiff)}%</span> {pairDiff > 0 ? 'lower' : 'higher'} than scale on the nearest matched day. The two methods have different error sources.</p>}
      {crossCheck !== null && crossCheck > 2 && <p className="text-sm text-amber-700">Lean mass differs by {crossCheck} kg between scale and skinfold methods on the nearest matched day.</p>}
      <p className="text-xs text-gray-400 border-t border-gray-100 pt-2">Scale BF% has higher day-to-day variability than skinfold. Trends over 4+ weeks matter more than single readings. Both methods carry ±3–5% error.</p>
    </div>
  )
}
