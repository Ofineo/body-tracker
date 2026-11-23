'use client'
import { use, useEffect, useState } from 'react'
import { getCheckIn } from '@/lib/db/checkins'
import type { CheckIn } from '@/types'
import CheckInForm from '@/components/forms/CheckInForm'
export default function EditCheckInPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [ci, setCi] = useState<CheckIn | null>(null)
  useEffect(() => { getCheckIn(id).then(c => setCi(c ?? null)) }, [id])
  if (!ci) return <p className="text-gray-500">Loading…</p>
  return <div><h1 className="text-2xl font-bold mb-6">Edit Check-In</h1><CheckInForm existing={ci} /></div>
}
