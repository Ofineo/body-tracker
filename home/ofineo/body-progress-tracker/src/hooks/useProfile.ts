'use client'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/lib/db'
import { DEFAULT_PROFILE } from '@/lib/db/profile'

export function useProfile() {
  const profile = useLiveQuery(() => db.profile.get('profile'), [])
  return profile ?? DEFAULT_PROFILE
}
