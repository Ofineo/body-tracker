import { describe, it, expect } from 'vitest'
import { sevenDayAvgWeight } from '../trends'
import type { CheckIn } from '@/types'

function ci(date: string, w: number): CheckIn {
  return { id: date, date, bodyWeightKg: w, waistCm: null, chestCm: null, hipsCm: null, thighLeftCm: null, thighRightCm: null, calfLeftCm: null, calfRightCm: null, upperArmRelaxedLeftCm: null, upperArmRelaxedRightCm: null, upperArmFlexedLeftCm: null, upperArmFlexedRightCm: null, neckCm: null, skinfoldChest: [null,null,null], skinfoldAbdomen: [null,null,null], skinfoldThigh: [null,null,null], skinfoldSumMm: null, bodyFatPct: null, fatMassKg: null, leanMassKg: null, waistToHeightRatio: null, ageAtCheckIn: 47, heightCmAtCheckIn: 180, sleepHours: null, sleepScore: null, rhr: null, sleepSource: 'manual', sleepScoreSource: 'manual', rhrSource: 'manual', notes: '', createdAt: '', updatedAt: '' }
}

describe('sevenDayAvgWeight', () => {
  it('case 6: 3+ entries in window → returns mean rounded to 2dp', () => {
    const checkIns = [ci('2024-01-01', 80), ci('2024-01-02', 81), ci('2024-01-03', 82)]
    expect(sevenDayAvgWeight(checkIns, '2024-01-07')).toBe(81)
  })
  it('case 7: 2 entries in window → returns null', () => {
    const checkIns = [ci('2024-01-01', 80), ci('2024-01-02', 81)]
    expect(sevenDayAvgWeight(checkIns, '2024-01-07')).toBeNull()
  })
})
