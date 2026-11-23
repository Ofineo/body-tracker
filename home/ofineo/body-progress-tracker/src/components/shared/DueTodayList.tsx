'use client'
import { useCheckIns } from '@/hooks/useCheckIns'
import { useProfile } from '@/hooks/useProfile'
import { getDueToday } from '@/lib/reminders/schedule'
import { format } from 'date-fns'

export default function DueTodayList() {
  const checkIns = useCheckIns()
  const profile = useProfile()
  const today = format(new Date(), 'yyyy-MM-dd')
  const items = getDueToday(today, checkIns, profile)
  if (items.length === 0) return null
  return (
    <div className="card mb-4">
      <h2 className="font-semibold text-sm text-gray-500 uppercase tracking-wide mb-2">Due today</h2>
      <ul className="flex flex-wrap gap-2">
        {items.map(item => (
          <li key={item.key} className="text-xs bg-green-50 text-green-700 rounded-full px-3 py-1 font-medium">{item.label}</li>
        ))}
      </ul>
    </div>
  )
}
