import type { CheckIn } from '@/types'
import { parseISO, differenceInDays, subDays, format } from 'date-fns'

export function sevenDayAvgWeight(checkIns: CheckIn[], date: string): number | null {
  const d = parseISO(date)
  const window = checkIns.filter(c => {
    const diff = differenceInDays(d, parseISO(c.date))
    return diff >= 0 && diff <= 6 && c.bodyWeightKg !== null
  })
  if (window.length < 3) return null
  return Math.round(window.reduce((s, c) => s + c.bodyWeightKg!, 0) / window.length * 100) / 100
}

export function nearestAtOrBefore(checkIns: CheckIn[], date: string): CheckIn | null {
  const d = parseISO(date)
  const eligible = checkIns.filter(c => parseISO(c.date) <= d)
    .sort((a, b) => b.date.localeCompare(a.date))
  return eligible[0] ?? null
}

export function nWeekChange(checkIns: CheckIn[], currentDate: string, weeks: number, field: keyof CheckIn): number | null {
  const current = nearestAtOrBefore(checkIns, currentDate)
  const pastDate = format(subDays(parseISO(currentDate), weeks * 7), 'yyyy-MM-dd')
  const past = nearestAtOrBefore(checkIns, pastDate)
  if (!current || !past) return null
  const a = current[field] as number | null
  const b = past[field] as number | null
  if (a === null || b === null) return null
  return Math.round((a - b) * 100) / 100
}

export function weeklyRate(checkIns: CheckIn[], currentDate: string, weeks: number, field: keyof CheckIn): number | null {
  const change = nWeekChange(checkIns, currentDate, weeks, field)
  if (change === null) return null
  return Math.round((change / weeks) * 1000) / 1000
}

export function allSevenDayAvgs(checkIns: CheckIn[]): { date: string; avg: number }[] {
  return checkIns
    .map(c => ({ date: c.date, avg: sevenDayAvgWeight(checkIns, c.date) }))
    .filter((x): x is { date: string; avg: number } => x.avg !== null)
}
