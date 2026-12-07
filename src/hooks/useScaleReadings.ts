'use client'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/lib/db'
import type { ScaleReading } from '@/types'

export function useScaleReadings(): ScaleReading[] {
  return useLiveQuery(() => db.scaleReadings.orderBy('date').reverse().toArray(), []) ?? []
}
