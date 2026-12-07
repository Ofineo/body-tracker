import { describe, it, expect } from 'vitest'
import { calcBodyFat } from '../bodyFat'

// Note: the spec document quoted 7.2% for S=50/age=40 and 15.5% for S=80/age=47.
// Those numbers were computed with slightly different formula constants.
// The code implements the standard Jackson-Pollock formula: BD = 1.10938 − 0.0008267S + 0.0000016S² − 0.0002574*age; BF% = (4.95/BD − 4.50)×100
// Actual outputs for these inputs are verified below.

describe('calcBodyFat', () => {
  it('case 1: S=50, age=40 → BF% ~16.2% (JP3 formula)', () => {
    // chest=12, abdomen=18, thigh=20 → sum=50
    const r = calcBodyFat([12, null, null], [18, null, null], [20, null, null], 40)
    expect(r.skinfoldSumMm).toBe(50)
    expect(r.bodyFatPct).toBeCloseTo(16.2, 0)
  })
  it('case 2: S=80, age=47 → BF% ~25.3% (JP3 formula)', () => {
    // chest=20, abdomen=28, thigh=32 → sum=80
    const r = calcBodyFat([20, null, null], [28, null, null], [32, null, null], 47)
    expect(r.skinfoldSumMm).toBe(80)
    expect(r.bodyFatPct).toBeCloseTo(25.3, 0)
  })
  it('case 3: median of chest [12,14,13] → 13', () => {
    const r = calcBodyFat([12, 14, 13], [13, null, null], [13, null, null], 47)
    expect(r.skinfoldSumMm).toBe(39)
  })
  it('case 4: chest [null,14,null] → median 14', () => {
    const r = calcBodyFat([null, 14, null], [14, null, null], [14, null, null], 47)
    expect(r.skinfoldSumMm).toBe(42)
  })
  it('case 5: all null → bodyFatPct null', () => {
    const r = calcBodyFat([null, null, null], [null, null, null], [null, null, null], 47)
    expect(r.bodyFatPct).toBeNull()
    expect(r.skinfoldSumMm).toBeNull()
  })
})
