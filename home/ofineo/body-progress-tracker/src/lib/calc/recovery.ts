import type { CheckIn } from '@/types'
import { parseISO, differenceInDays } from 'date-fns'

function windowEntries(checkIns: CheckIn[], date: string, days: number) {
  const d = parseISO(date)
  return checkIns.filter(c => {
    const diff = differenceInDays(d, parseISO(c.date))
    return diff >= 0 && diff < days
  })
}

export function sevenDayAvgSleep(checkIns: CheckIn[], date: string): number | null {
  const entries = windowEntries(checkIns, date, 7).filter(c => c.sleepHours !== null)
  if (entries.length < 3) return null
  return Math.round(entries.reduce((s, c) => s + c.sleepHours!, 0) / entries.length * 10) / 10
}

export function sevenDayAvgRHR(checkIns: CheckIn[], date: string): number | null {
  const entries = windowEntries(checkIns, date, 7).filter(c => c.rhr !== null)
  if (entries.length < 3) return null
  return Math.round(entries.reduce((s, c) => s + c.rhr!, 0) / entries.length)
}

export function recoveryBaseline(checkIns: CheckIn[], date: string, field: 'sleepHours' | 'rhr'): number | null {
  const entries = windowEntries(checkIns, date, 28).filter(c => c[field] !== null)
  if (entries.length < 14) return null
  return Math.round(entries.reduce((s, c) => s + (c[field] as number), 0) / entries.length * 10) / 10
}

export function isSleepLow(checkIns: CheckIn[], date: string): boolean {
  const avg = sevenDayAvgSleep(checkIns, date)
  return avg !== null && avg < 7
}

export function isRHRElevated(checkIns: CheckIn[], date: string): boolean {
  const baseline = recoveryBaseline(checkIns, date, 'rhr')
  if (baseline === null) return false
  const d = parseISO(date)
  const recent = checkIns
    .filter(c => { const diff = differenceInDays(d, parseISO(c.date)); return diff >= 0 && diff < 14 && c.rhr !== null })
    .sort((a, b) => b.date.localeCompare(a.date))
  let consecutive = 0
  for (const entry of recent) {
    if (entry.rhr! >= baseline + 5) { consecutive++; if (consecutive >= 3) return true }
    else break
  }
  return false
}
