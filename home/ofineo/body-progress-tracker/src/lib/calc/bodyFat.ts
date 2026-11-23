import type { CheckIn } from '@/types'

function median(values: (number | null)[]): number | null {
  const nums = values.filter((v): v is number => v !== null)
  if (nums.length === 0) return null
  const sorted = [...nums].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

export function calcBodyFat(
  skinfoldChest: [number | null, number | null, number | null],
  skinfoldAbdomen: [number | null, number | null, number | null],
  skinfoldThigh: [number | null, number | null, number | null],
  age: number
): { skinfoldSumMm: number | null; bodyFatPct: number | null } {
  const chest = median(skinfoldChest)
  const abdomen = median(skinfoldAbdomen)
  const thigh = median(skinfoldThigh)
  if (chest === null || abdomen === null || thigh === null) {
    return { skinfoldSumMm: null, bodyFatPct: null }
  }
  const S = chest + abdomen + thigh
  const BD = 1.10938 - 0.0008267 * S + 0.0000016 * S * S - 0.0002574 * age
  const bf = (4.95 / BD - 4.5) * 100
  return { skinfoldSumMm: Math.round(S * 10) / 10, bodyFatPct: Math.round(bf * 10) / 10 }
}

export function calcCheckIn(
  data: Pick<CheckIn, 'bodyWeightKg' | 'waistCm' | 'skinfoldChest' | 'skinfoldAbdomen' | 'skinfoldThigh'>,
  age: number,
  heightCm: number
): Pick<CheckIn, 'skinfoldSumMm' | 'bodyFatPct' | 'fatMassKg' | 'leanMassKg' | 'waistToHeightRatio'> {
  const { skinfoldSumMm, bodyFatPct } = calcBodyFat(data.skinfoldChest, data.skinfoldAbdomen, data.skinfoldThigh, age)
  const fatMassKg = data.bodyWeightKg !== null && bodyFatPct !== null
    ? Math.round(data.bodyWeightKg * (bodyFatPct / 100) * 100) / 100 : null
  const leanMassKg = data.bodyWeightKg !== null && fatMassKg !== null
    ? Math.round((data.bodyWeightKg - fatMassKg) * 100) / 100 : null
  const waistToHeightRatio = data.waistCm !== null && heightCm > 0
    ? Math.round((data.waistCm / heightCm) * 1000) / 1000 : null
  return { skinfoldSumMm, bodyFatPct, fatMassKg, leanMassKg, waistToHeightRatio }
}
