import { describe, it, expect } from 'vitest'
import { recoveryBaseline, isRHRElevated } from '../recovery'
import type { CheckIn } from '@/types'

function ci(date: string, rhr: number | null, sleep: number | null = null): CheckIn {
  return { id: date, date, bodyWeightKg: null, waistCm: null, chestCm: null, hipsCm: null, thighLeftCm: null, thighRightCm: null, calfLeftCm: null, calfRightCm: null, upperArmRelaxedLeftCm: null, upperArmRelaxedRightCm: null, upperArmFlexedLeftCm: null, upperArmFlexedRightCm: null, neckCm: null, skinfoldChest: [null,null,null], skinfoldAbdomen: [null,null,null], skinfoldThigh: [null,null,null], skinfoldSumMm: null, bodyFatPct: null, fatMassKg: null, leanMassKg: null, waistToHeightRatio: null, ageAtCheckIn: 47, heightCmAtCheckIn: 180, sleepHours: sleep, sleepScore: null, rhr, sleepSource: 'manual', sleepScoreSource: 'manual', rhrSource: 'manual', notes: '', createdAt: '', updatedAt: '' }
}

function daysEndingOn(anchor: string, n: number, rhr: number): CheckIn[] {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(anchor); d.setDate(d.getDate() - (n - 1 - i))
    return ci(d.toISOString().slice(0, 10), rhr)
  })
}

describe('recoveryBaseline', () => {
  it('case 8: 14+ entries in 28 days → returns mean', () => {
    const c = daysEndingOn('2024-02-01', 14, 55)
    expect(recoveryBaseline(c, '2024-02-01', 'rhr')).toBe(55)
  })
  it('case 9: 13 entries → returns null', () => {
    const c = daysEndingOn('2024-02-01', 13, 55)
    expect(recoveryBaseline(c, '2024-02-01', 'rhr')).toBeNull()
  })
})

describe('isRHRElevated', () => {
  it('case 10: 3 consecutive days ≥ baseline+5 → true', () => {
    // 14 baseline entries at rhr=55 ending 4 days before anchor (outside 14-day check window but inside 28-day baseline window)
    // Elevated entries at rhr=70 — well above baseline+5=60, even if baseline creeps up slightly
    const baseEnd = '2024-01-28'
    const base = daysEndingOn(baseEnd, 14, 55)
    const elevated = [
      ci('2024-02-01', 70),
      ci('2024-01-31', 70),
      ci('2024-01-30', 70),
    ]
    expect(isRHRElevated([...elevated, ...base], '2024-02-01')).toBe(true)
  })
  it('case 11: 2 consecutive then gap → false', () => {
    const baseEnd = '2024-01-28'
    const base = daysEndingOn(baseEnd, 14, 55)
    const mixed = [
      ci('2024-02-01', 70),
      ci('2024-01-31', 55), // gap
      ci('2024-01-30', 70),
    ]
    expect(isRHRElevated([...mixed, ...base], '2024-02-01')).toBe(false)
  })
})
