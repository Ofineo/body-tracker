'use client'
import type { CheckIn, Profile } from '@/types'
import { weeklyRate, nearestAtOrBefore } from '@/lib/calc/trends'
import { format, addWeeks } from 'date-fns'

export default function GoalSection({ checkIns, profile }: { checkIns: CheckIn[]; profile: Profile }) {
  const today = format(new Date(), 'yyyy-MM-dd')
  const latest = nearestAtOrBefore(checkIns, today)
  const first = checkIns[0]
  const targetBF = profile.targetBodyFatPct
  const currentBF = latest?.bodyFatPct ?? null
  const firstBF = first?.bodyFatPct ?? null
  const bfRate = weeklyRate(checkIns, today, 8, 'bodyFatPct')
  let estimatedDate: string | null = null
  if (currentBF !== null && bfRate !== null && bfRate < 0 && currentBF > targetBF)
    estimatedDate = format(addWeeks(new Date(), (currentBF - targetBF) / Math.abs(bfRate)), 'MMM d, yyyy')
  const progress = firstBF !== null && currentBF !== null && firstBF > targetBF
    ? Math.min(100, Math.max(0, Math.round(((firstBF - currentBF) / (firstBF - targetBF)) * 100))) : null

  return (
    <div className="card">
      <h2 className="font-semibold text-sm text-gray-500 uppercase tracking-wide mb-3">Goal</h2>
      <div className="flex flex-wrap gap-6 mb-3">
        <div><span className="text-xs text-gray-500">Target body fat</span><p className="text-xl font-bold">{targetBF}%</p></div>
        {profile.targetWaistCm && <div><span className="text-xs text-gray-500">Target waist</span><p className="text-xl font-bold">{profile.targetWaistCm} cm</p></div>}
        <div><span className="text-xs text-gray-500">Estimated reach</span><p className="text-xl font-bold">{estimatedDate ?? 'Not enough data'}</p></div>
      </div>
      {progress !== null && (
        <div>
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Progress to {targetBF}% body fat</span><span>{progress}%</span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${progress}%` }}
              role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} />
          </div>
        </div>
      )}
    </div>
  )
}
