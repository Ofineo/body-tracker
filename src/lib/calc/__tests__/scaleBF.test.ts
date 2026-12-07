import { describe, it, expect } from 'vitest'
import { filterStandard, sevenDayAvgScaleBF, scaleBFNoiseBand, matchedPairDiff, leanMassCrossCheck } from '../scaleBF'
import type { ScaleReading, CheckIn } from '@/types'

function sr(date: string, bf: number | null, isStd = true, lean: number | null = null): ScaleReading {
  return { id: date, date, time: null, bodyWeightKg: null, bodyFatPct: bf, fatMassKg: null, leanMassKg: lean, muscleMassKg: null, boneMassKg: null, bodyWaterPct: null, visceralFatRating: null, metabolicAge: null, isStandardReading: isStd, notes: '', createdAt: '', updatedAt: '' }
}
function ci(date: string, bf: number | null, lean: number | null = null): CheckIn {
  return { id: date, date, bodyWeightKg: null, waistCm: null, chestCm: null, hipsCm: null, thighLeftCm: null, thighRightCm: null, calfLeftCm: null, calfRightCm: null, upperArmRelaxedLeftCm: null, upperArmRelaxedRightCm: null, upperArmFlexedLeftCm: null, upperArmFlexedRightCm: null, neckCm: null, skinfoldChest: [null,null,null], skinfoldAbdomen: [null,null,null], skinfoldThigh: [null,null,null], skinfoldSumMm: null, bodyFatPct: bf, fatMassKg: null, leanMassKg: lean, waistToHeightRatio: null, ageAtCheckIn: 47, heightCmAtCheckIn: 180, sleepHours: null, sleepScore: null, rhr: null, sleepSource: 'manual', sleepScoreSource: 'manual', rhrSource: 'manual', notes: '', createdAt: '', updatedAt: '' }
}

function daysAgo(anchor: string, n: number): string {
  const d = new Date(anchor); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10)
}

describe('filterStandard', () => {
  it('case 14: 5 readings, 2 non-standard → 3 standard', () => {
    const readings = [sr('2024-01-01', 20, true), sr('2024-01-02', 20, false), sr('2024-01-03', 20, true), sr('2024-01-04', 20, false), sr('2024-01-05', 20, true)]
    expect(filterStandard(readings)).toHaveLength(3)
  })
})

describe('sevenDayAvgScaleBF', () => {
  it('case 15: fewer than 3 standard in window → null', () => {
    const readings = [sr('2024-01-01', 20, true), sr('2024-01-02', 20, true)]
    expect(sevenDayAvgScaleBF(readings, '2024-01-07')).toBeNull()
  })
  it('case 14 (avg): 3 standard in window, 2 non-standard excluded', () => {
    const readings = [sr('2024-01-05', 21, true), sr('2024-01-04', 20, true), sr('2024-01-03', 19, true), sr('2024-01-02', 15, false), sr('2024-01-01', 15, false)]
    expect(sevenDayAvgScaleBF(readings, '2024-01-07')).toBe(20)
  })
})

describe('scaleBFNoiseBand', () => {
  it('case 16: 14+ standard readings → returns mean and sd', () => {
    const readings = Array.from({ length: 14 }, (_, i) => sr(daysAgo('2024-02-01', i), 20, true))
    const result = scaleBFNoiseBand(readings, '2024-02-01')
    expect(result).not.toBeNull()
    expect(result!.mean).toBe(20)
    expect(result!.sd).toBe(0)
  })
  it('case 17: 13 standard readings → null', () => {
    const readings = Array.from({ length: 13 }, (_, i) => sr(daysAgo('2024-02-01', i), 20, true))
    expect(scaleBFNoiseBand(readings, '2024-02-01')).toBeNull()
  })
})

describe('matchedPairDiff', () => {
  it('case 18: skinfold 18.0, scale 20.5 same day → diff -2.5', () => {
    const checkIns = [ci('2024-01-01', 18.0)]
    const readings = [sr('2024-01-01', 20.5)]
    expect(matchedPairDiff(checkIns, readings, '2024-01-01')).toBe(-2.5)
  })
  it('case 19: nearest readings 2 days apart → null', () => {
    const checkIns = [ci('2024-01-01', 18.0)]
    const readings = [sr('2024-01-03', 20.5)]
    expect(matchedPairDiff(checkIns, readings, '2024-01-03')).toBeNull()
  })
})

describe('leanMassCrossCheck', () => {
  it('case 20: scale lean=72, skinfold lean=69 → 3 (>2 kg)', () => {
    const checkIns = [ci('2024-01-01', null, 69)]
    const readings = [sr('2024-01-01', null, true, 72)]
    expect(leanMassCrossCheck(checkIns, readings, '2024-01-01')).toBe(3)
  })
  it('case 21: scale lean=72, skinfold lean=70.5 → 1.5 (≤2 kg)', () => {
    const checkIns = [ci('2024-01-01', null, 70.5)]
    const readings = [sr('2024-01-01', null, true, 72)]
    expect(leanMassCrossCheck(checkIns, readings, '2024-01-01')).toBe(1.5)
  })
})
