import type { CheckIn, ScaleReading } from '@/types'
import { parseISO, differenceInCalendarDays, differenceInDays } from 'date-fns'

export function filterStandard(readings: ScaleReading[]): ScaleReading[] {
  return readings.filter(r => r.isStandardReading)
}

export function sevenDayAvgScaleBF(readings: ScaleReading[], date: string): number | null {
  const d = parseISO(date)
  const std = filterStandard(readings)
  const window = std.filter(r => {
    const diff = differenceInDays(d, parseISO(r.date))
    return diff >= 0 && diff <= 6 && r.bodyFatPct !== null
  })
  if (window.length < 3) return null
  const sum = window.reduce((s, r) => s + r.bodyFatPct!, 0)
  return Math.round(sum / window.length * 10) / 10
}

export function scaleBFNoiseBand(readings: ScaleReading[], date: string): { mean: number; sd: number } | null {
  const d = parseISO(date)
  const std = filterStandard(readings)
  const window = std.filter(r => {
    const diff = differenceInDays(d, parseISO(r.date))
    return diff >= 0 && diff <= 27 && r.bodyFatPct !== null
  })
  if (window.length < 14) return null
  const vals = window.map(r => r.bodyFatPct!)
  const mean = vals.reduce((s, v) => s + v, 0) / vals.length
  const variance = vals.reduce((s, v) => s + (v - mean) ** 2, 0) / vals.length
  const sd = Math.sqrt(variance)
  return { mean: Math.round(mean * 10) / 10, sd: Math.round(sd * 100) / 100 }
}

export function matchedPairDiff(
  checkIns: CheckIn[],
  scaleReadings: ScaleReading[],
  date: string
): number | null {
  const d = parseISO(date)
  const ci = checkIns
    .filter(c => c.bodyFatPct !== null && parseISO(c.date) <= d)
    .sort((a, b) => b.date.localeCompare(a.date))[0]
  if (!ci) return null
  const sr = filterStandard(scaleReadings).find(r => {
    const diff = Math.abs(differenceInCalendarDays(parseISO(r.date), parseISO(ci.date)))
    return diff <= 1 && r.bodyFatPct !== null
  })
  if (!sr) return null
  return Math.round((ci.bodyFatPct! - sr.bodyFatPct!) * 10) / 10
}

export function leanMassCrossCheck(
  checkIns: CheckIn[],
  scaleReadings: ScaleReading[],
  date: string
): number | null {
  const d = parseISO(date)
  const ci = checkIns
    .filter(c => c.leanMassKg !== null && parseISO(c.date) <= d)
    .sort((a, b) => b.date.localeCompare(a.date))[0]
  if (!ci) return null
  const sr = filterStandard(scaleReadings).find(r => {
    const diff = Math.abs(differenceInCalendarDays(parseISO(r.date), parseISO(ci.date)))
    return diff <= 1 && r.leanMassKg !== null
  })
  if (!sr) return null
  return Math.round(Math.abs(ci.leanMassKg! - sr.leanMassKg!) * 10) / 10
}
