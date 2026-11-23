import { parseISO, differenceInDays, getDay } from 'date-fns'
import type { CheckIn, Profile } from '@/types'

export interface DueItem { label: string; key: string }

export function getDueToday(today: string, checkIns: CheckIn[], profile: Profile): DueItem[] {
  const items: DueItem[] = []
  const d = parseISO(today)
  items.push({ label: 'Log body weight', key: 'weight' })
  if (profile.recoveryTrackingEnabled) {
    items.push({ label: 'Log sleep hours', key: 'sleep' })
    items.push({ label: 'Log resting heart rate', key: 'rhr' })
  }
  if (getDay(d) === 0) items.push({ label: 'Measure waist', key: 'waist' })
  const lastLimb = checkIns.filter(c => c.thighLeftCm !== null).sort((a,b) => b.date.localeCompare(a.date))[0]
  if (!lastLimb || differenceInDays(d, parseISO(lastLimb.date)) >= 14)
    items.push({ label: 'Measure limbs and chest', key: 'limbs' })
  const lastFull = checkIns.filter(c => c.skinfoldChest[0] !== null).sort((a,b) => b.date.localeCompare(a.date))[0]
  if (!lastFull || differenceInDays(d, parseISO(lastFull.date)) >= 28)
    items.push({ label: 'Full measurements + body fat', key: 'full' })
  return items
}
