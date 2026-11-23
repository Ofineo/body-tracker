import type { CheckIn, TrainingSession, ProgressStatus } from '@/types'
import { nWeekChange } from './trends'
import { isRHRElevated, isSleepLow } from './recovery'

export interface StatusResult {
  status: ProgressStatus
  reason: string
  suggestion: string
  recoveryContext?: string
}

function bestE1RM(sessions: TrainingSession[]): number | null {
  let best: number | null = null
  for (const s of sessions)
    for (const ex of s.exercises)
      for (const set of ex.sets)
        if (set.e1rm !== null && (best === null || set.e1rm > best)) best = set.e1rm
  return best
}

export function computeProgressStatus(checkIns: CheckIn[], sessions: TrainingSession[], currentDate: string): StatusResult {
  if (checkIns.length < 2) return {
    status: 'Not enough data',
    reason: 'Not enough check-ins yet.',
    suggestion: 'Log at least 2 check-ins to start tracking progress.',
  }

  const waist4w = nWeekChange(checkIns, currentDate, 4, 'waistCm')
  const bf4w = nWeekChange(checkIns, currentDate, 4, 'bodyFatPct')
  const waist3w = nWeekChange(checkIns, currentDate, 3, 'waistCm')
  const bf3w = nWeekChange(checkIns, currentDate, 3, 'bodyFatPct')

  const now = new Date(currentDate).getTime()
  const ms4w = 4 * 7 * 24 * 60 * 60 * 1000
  const recent = sessions.filter(s => now - new Date(s.date).getTime() < ms4w)
  const previous = sessions.filter(s => { const age = now - new Date(s.date).getTime(); return age >= ms4w && age < ms4w * 2 })
  const strengthDown = bestE1RM(recent) !== null && bestE1RM(previous) !== null && bestE1RM(recent)! < bestE1RM(previous)!

  const sleepFlag = isSleepLow(checkIns, currentDate)
  const rhrFlag = isRHRElevated(checkIns, currentDate)
  const recoveryContext = (sleepFlag || rhrFlag)
    ? [sleepFlag && 'sleep below 7 h', rhrFlag && 'elevated resting heart rate'].filter(Boolean).join(' and ') as string
    : undefined

  if (strengthDown) return {
    status: 'Losing strength',
    reason: 'Best e1RM has decreased over the last two 4-week windows.',
    suggestion: 'Review training load and recovery. Consider a deload week.',
    recoveryContext,
  }

  if ((waist4w !== null && waist4w <= -0.5) || (bf4w !== null && bf4w <= -0.5)) return {
    status: 'Progressing',
    reason: 'Waist or body fat is trending down and strength is stable.',
    suggestion: 'Keep current training and nutrition approach.',
  }

  if ((waist3w === null || Math.abs(waist3w) < 0.5) && (bf3w === null || Math.abs(bf3w) < 0.5)) return {
    status: 'Flat',
    reason: 'No meaningful change in waist or body fat over 3 weeks.',
    suggestion: 'Review calorie intake or add one extra training session per week.',
  }

  return {
    status: 'Not enough data',
    reason: 'Not enough data to determine status.',
    suggestion: 'Continue logging daily weight and weekly measurements.',
  }
}
