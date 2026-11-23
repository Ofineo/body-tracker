export function calcE1RM(loadKg: number | null, reps: number | null): number | null {
  if (loadKg === null || reps === null) return null
  return Math.round(loadKg * (1 + reps / 30) * 10) / 10
}

export function isHardSet(rpe: number | null): boolean {
  return rpe === null || rpe >= 7
}
