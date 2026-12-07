import { describe, it, expect } from 'vitest'
import { generateICS } from '../ics'

describe('generateICS', () => {
  it('case 24: output contains VCALENDAR wrapper and at least one VEVENT', () => {
    const ics = generateICS()
    expect(ics).toContain('BEGIN:VCALENDAR')
    expect(ics).toContain('END:VCALENDAR')
    expect(ics).toContain('BEGIN:VEVENT')
    expect(ics).toContain('END:VEVENT')
  })
})
