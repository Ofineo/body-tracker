'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useTrainingSessions } from '@/hooks/useTraining'
import { deleteSession } from '@/lib/db/training'
import { sessionsPerWeek } from '@/lib/calc/muscleFocus'
import { format } from 'date-fns'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
export default function TrainingPage() {
  const sessions = useTrainingSessions(), today = format(new Date(), 'yyyy-MM-dd'), spw = sessionsPerWeek(sessions, today)
  const [del, setDel] = useState<string | null>(null)
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center"><h1 className="text-2xl font-bold">Training Log</h1><Link href="/training/new" className="btn-primary">+ New session</Link></div>
      <div className="card flex gap-4 items-center">
        <div><span className="text-xs text-gray-500">Sessions this week</span><p className={`text-2xl font-bold ${spw < 3 ? 'text-amber-600' : spw > 6 ? 'text-red-600' : 'text-green-700'}`}>{spw}</p></div>
        {spw < 3 && <p className="text-sm text-amber-600">⚠ Fewer than 3 sessions this week</p>}
        {spw > 6 && <p className="text-sm text-red-600">⚠ More than 6 sessions this week</p>}
      </div>
      {sessions.length === 0 && <div className="card text-center text-gray-500 py-8">No sessions yet. <Link href="/training/new" className="text-green-600 font-semibold">Log your first workout →</Link></div>}
      <div className="space-y-3">{sessions.map(s => (
        <div key={s.id} className="card">
          <div className="flex justify-between items-start mb-2"><span className="font-semibold">{s.date}</span><div className="flex gap-2"><Link href={`/training/${s.id}/edit`} className="text-sm text-green-600 hover:underline">Edit</Link><button className="text-sm text-red-500 hover:underline" onClick={() => setDel(s.id)}>Delete</button></div></div>
          {s.exercises.map((ex, i) => { const best = ex.sets.reduce<number | null>((b, x) => x.e1rm !== null && (b === null || x.e1rm > b) ? x.e1rm : b, null); return <div key={i} className="flex gap-3 text-sm"><span className="font-medium w-40 truncate">{ex.name}</span><span className="text-gray-400 capitalize text-xs">{ex.muscleGroup}</span>{best !== null && <span className="text-green-600 text-xs">best e1RM: {best.toFixed(1)} kg</span>}</div> })}
          {s.notes && <p className="text-xs text-gray-400 mt-2">{s.notes}</p>}
        </div>
      ))}</div>
      <ConfirmDialog open={!!del} title="Delete session?" message="This cannot be undone." confirmLabel="Delete" danger onConfirm={async () => { if (del) { await deleteSession(del); setDel(null) } }} onCancel={() => setDel(null)} />
    </div>
  )
}
