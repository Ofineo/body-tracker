import type { CheckIn, TrainingSession, MuscleGroup } from '@/types'
import { parseISO, differenceInDays } from 'date-fns'
import { nWeekChange } from './trends'

export interface MuscleFocusItem { muscleGroup: MuscleGroup; reason: string }

export function weeklyVolumeScore(sessions: TrainingSession[], date: string): Record<MuscleGroup, number> {
  const d = parseISO(date)
  const recent = sessions.filter(s => differenceInDays(d, parseISO(s.date)) < 7)
  const scores: Record<string, number> = {}
  for (const session of recent)
    for (const ex of session.exercises)
      scores[ex.muscleGroup] = (scores[ex.muscleGroup] ?? 0) + ex.sets.filter(s => s.isHardSet).length
  return scores as Record<MuscleGroup, number>
}

export function sessionsPerWeek(sessions: TrainingSession[], date: string): number {
  const d = parseISO(date)
  return sessions.filter(s => differenceInDays(d, parseISO(s.date)) < 7).length
}

export function muscleFocusItems(checkIns: CheckIn[], sessions: TrainingSession[], currentDate: string): MuscleFocusItem[] {
  const items: MuscleFocusItem[] = []
  const volume = weeklyVolumeScore(sessions, currentDate)
  const allGroups: MuscleGroup[] = ['chest','back','shoulders','arms','core','quads','hamstrings','glutes','calves']

  for (const mg of allGroups) {
    const v = volume[mg] ?? 0
    if (v < 6) items.push({ muscleGroup: mg, reason: `Low weekly volume: ${v} hard sets (target ≥ 6)` })
  }

  const siteMap: Partial<Record<keyof CheckIn, MuscleGroup>> = {
    thighLeftCm: 'quads', thighRightCm: 'quads',
    calfLeftCm: 'calves', calfRightCm: 'calves',
    upperArmFlexedLeftCm: 'arms', upperArmFlexedRightCm: 'arms',
  }
  for (const [field, mg] of Object.entries(siteMap) as [keyof CheckIn, MuscleGroup][]) {
    const change = nWeekChange(checkIns, currentDate, 8, field)
    const sessPerWeek = sessions.filter(s =>
      differenceInDays(parseISO(currentDate), parseISO(s.date)) < 56 &&
      s.exercises.some(e => e.muscleGroup === mg)
    ).length / 8
    if (change !== null && change < 0.5 && sessPerWeek < 2 && !items.find(i => i.muscleGroup === mg && i.reason.startsWith('Lagging')))
      items.push({ muscleGroup: mg, reason: `Lagging site: < 0.5 cm gain over 8 weeks with < 2 sessions/week` })
  }

  const chest = volume['chest'] ?? 0
  const back = volume['back'] ?? 0
  const upper = chest + back + (volume['shoulders'] ?? 0) + (volume['arms'] ?? 0)
  const lower = (volume['quads'] ?? 0) + (volume['hamstrings'] ?? 0) + (volume['glutes'] ?? 0) + (volume['calves'] ?? 0)
  if (lower > 0 && upper / lower > 1.5)
    items.push({ muscleGroup: 'back', reason: 'Balance gap: upper body volume exceeds lower body by more than 1.5×' })
  if (back > 0 && chest / back > 1.5)
    items.push({ muscleGroup: 'back', reason: 'Balance gap: chest sets exceed back sets by more than 1.5×' })

  return items
}
