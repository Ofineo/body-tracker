import { describe, it, expect } from 'vitest'

function validateScaleBF(val: number | null): boolean {
  if (val === null) return true
  return val >= 3 && val <= 60
}

describe('scale form validation', () => {
  it('case 22: bodyFatPct=65 → invalid (warning required)', () => {
    expect(validateScaleBF(65)).toBe(false)
  })
  it('case 23: bodyFatPct=20 → valid', () => {
    expect(validateScaleBF(20)).toBe(true)
  })
})
