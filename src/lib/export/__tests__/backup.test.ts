import { describe, it, expect } from 'vitest'
import { differenceInDays, parseISO } from 'date-fns'

function shouldShowBackupWarning(lastBackupAt: string | null): boolean {
  if (!lastBackupAt) return true
  return differenceInDays(new Date(), parseISO(lastBackupAt)) > 14
}

describe('lastBackupAt warning', () => {
  it('case 25a: lastBackupAt 15 days ago → warning shown', () => {
    const d = new Date(); d.setDate(d.getDate() - 15)
    expect(shouldShowBackupWarning(d.toISOString().slice(0, 10))).toBe(true)
  })
  it('case 25b: lastBackupAt today → no warning', () => {
    expect(shouldShowBackupWarning(new Date().toISOString().slice(0, 10))).toBe(false)
  })
  it('case 25c: null → warning shown', () => {
    expect(shouldShowBackupWarning(null)).toBe(true)
  })
})
