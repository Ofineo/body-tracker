import { describe, it, expect } from 'vitest'
import { computeProgressStatus } from '../progressStatus'
import type { CheckIn } from '@/types'

function ci(date: string, waist: number | null, bf: number | null = null): CheckIn {
  return { id: date, date, bodyWeightKg: 80, waistCm: waist, chestCm: null, hipsCm: null, thighLeftCm: null, thighRightCm: null, calfLeftCm: null, calfRightCm: null, upperArmRelaxedLeftCm: null, upperArmRelaxedRightCm: null, upperArmFlexedLeftCm: null, upperArmFlexedRightCm: null, neckCm: null, skinfoldChest: [null,null,null], skinfoldAbdomen: [null,null,null], skinfoldThigh: [null,null,null], skinfoldSumMm: null, bodyFatPct: bf, fatMassKg: null, leanMassKg: null, waistToHeightRatio: null, ageAtCheckIn: 47, heightCmAtCheckIn: 180, sleepHours: null, sleepScore: null, rhr: null, sleepSource: 'manual', sleepScoreSource: 'manual', rhrSource: 'manual', notes: '', createdAt: '', updatedAt: '' }
}

describe('computeProgressStatus', () => {
  it('case 12: waist down 0.6 cm in 4 weeks → Progressing', () => {
    const checkIns = [ci('2024-01-01', 85), ci('2024-01-29', 84.4)]
    const result = computeProgressStatus(checkIns, [], '2024-01-29')
    expect(result.status).toBe('Progressing')
  })
  it('case 13: no change in 3 weeks → Flat', () => {
    const checkIns = [ci('2024-01-01', 85), ci('2024-01-10', 85), ci('2024-01-22', 85)]
    const result = computeProgressStatus(checkIns, [], '2024-01-22')
    expect(result.status).toBe('Flat')
  })
})
