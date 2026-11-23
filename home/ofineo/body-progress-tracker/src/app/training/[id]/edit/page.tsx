'use client'
import { use, useEffect, useState } from 'react'
import { getSession } from '@/lib/db/training'
import type { TrainingSession } from '@/types'
import TrainingSessionForm from '@/components/forms/TrainingSessionForm'

export default function EditTrainingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [session, setSession] = useState<TrainingSession | null>(null)
  useEffect(() => { getSession(id).then(s => setSession(s ?? null)) }, [id])
  if (!session) return <p className="text-gray-500">Loading…</p>
  return <div><h1 className="text-2xl font-bold mb-6">Edit Session</h1><TrainingSessionForm existing={session} /></div>
}
