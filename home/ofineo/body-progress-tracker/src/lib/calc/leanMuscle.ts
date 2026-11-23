import type { CheckIn } from '@/types'
import { nWeekChange } from './trends'

export type SiteStatus = 'holding' | 'losing' | 'unknown'

export interface LimbSiteResult {
  site: string
  field: keyof CheckIn
  status: SiteStatus
  change: number | null
  waistChange: number | null
}

const LIMB_SITES: { site: string; field: keyof CheckIn }[] = [
  { site: 'Thigh (L)', field: 'thighLeftCm' },
  { site: 'Thigh (R)', field: 'thighRightCm' },
  { site: 'Calf (L)', field: 'calfLeftCm' },
  { site: 'Calf (R)', field: 'calfRightCm' },
  { site: 'Upper Arm (L)', field: 'upperArmFlexedLeftCm' },
  { site: 'Upper Arm (R)', field: 'upperArmFlexedRightCm' },
]

export function leanMuscleStatus(
  checkIns: CheckIn[],
  currentDate: string,
  weeks = 4
): LimbSiteResult[] {
  const waistChange = nWeekChange(checkIns, currentDate, weeks, 'waistCm')

  return LIMB_SITES.map(({ site, field }) => {
    const change = nWeekChange(checkIns, currentDate, weeks, field)

    let status: SiteStatus = 'unknown'
    if (waistChange !== null && waistChange < 0 && change !== null) {
      if (change >= 0) status = 'holding'
      else if (change < -1) status = 'losing'
    }

    return { site, field, status, change, waistChange }
  })
}
