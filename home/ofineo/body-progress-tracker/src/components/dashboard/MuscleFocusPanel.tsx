'use client'
import type { CheckIn, TrainingSession } from '@/types'
import { muscleFocusItems } from '@/lib/calc/muscleFocus'
import { isSleepLow, isRHRElevated } from '@/lib/calc/recovery'
import { format } from 'date-fns'

export default function MuscleFocusPanel({ checkIns, sessions }: { checkIns: CheckIn[]; sessions: TrainingSession[] }) {
  const today = format(new Date(), 'yyyy-MM-dd')
  const items = muscleFocusItems(checkIns, sessions, today)
  const sleepLow = isSleepLow(checkIns, today)
  const rhrUp = isRHRElevated(checkIns, today)
  if (items.length === 0 && !sleepLow && !rhrUp) return null
  return (
    <div className="card">
      <h2 className="font-semibold text-sm text-gray-500 uppercase tracking-wide mb-3">Muscle Focus</h2>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm">
            <span className="capitalize font-medium text-gray-800 w-28 shrink-0">{item.muscleGroup}</span>
            <span className="text-gray-600">{item.reason}</span>
          </li>
        ))}
        {sleepLow && <li className="text-sm text-amber-700">Sleep below 7 h average this week.</li>}
        {rhrUp && <li className="text-sm text-amber-700">Resting heart rate elevated for 3+ consecutive days.</li>}
      </ul>
    </div>
  )
}
