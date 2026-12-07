'use client'
import { use, useEffect, useState } from 'react'
import ScaleReadingForm from '@/components/forms/ScaleReadingForm'
import { getScaleReading } from '@/lib/db/scale'
import type { ScaleReading } from '@/types'

export default function EditScalePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [reading, setReading] = useState<ScaleReading | undefined>(undefined)
  const [loading, setLoading] = useState(true)
  useEffect(() => { getScaleReading(id).then(r => { setReading(r); setLoading(false) }) }, [id])
  if (loading) return <div className="p-8 text-gray-400">Loading…</div>
  if (!reading) return <div className="p-8 text-red-500">Scale reading not found.</div>
  return <div><h1 className="text-2xl font-bold mb-6">Edit Scale Reading</h1><ScaleReadingForm existing={reading} /></div>
}
