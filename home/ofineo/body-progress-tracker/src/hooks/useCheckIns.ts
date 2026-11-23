'use client'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/lib/db'
import type { CheckIn } from '@/types'

export function useCheckIns(): CheckIn[] {
  return useLiveQuery(() => db.checkIns.orderBy('date').toArray(), []) ?? []
}
