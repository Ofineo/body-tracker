'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useTrainingSessions } from '@/hooks/useTraining'
import { deleteSession } from '@/lib/db/training'
import { sessionsPerWeek } from '@/lib/calc/muscleFocus'
import { format } from 'date-fns'
import ConfirmDialog from '@/components/shared/ConfirmDialog'

export default function TrainingPage() {
  const sessions = useTrainingSessions()
  const today = format(new Date(), 'yyyy-MM-dd')
  const perWeek = sessionsPerWeek(sessions, today)
  const [toDelete, setToDelete] = useState<string | null>(null)
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Training Log</h1>
        <Link href="/training/new" className="btn-primary">+ New session</Link>
      </div>
      <div className="card flex gap-4 items-center">
        <div>
          <span className="text-xs text-gray-500">Sessions this week</span>
          <p className={`text-2xl font-bold ${perWeek < 3 ? 'text-amber-600' : perWeek > 6 ? 'text-red-600' : 'text-green-700'}`}>{perWeek}</p>
        </div>
        {perWeek < 3 && <p className="text-sm text-amber-600">⚠ Fewer than 3 sessions this week</p>}
        {perWeek > 6 && <p className="text-sm text-red-600">⚠ More than 6 sessions this week</p>}
      </div>
      {sessions.length === 0 && (
        <div className="card text-center text-gray-500 py-8">No sessions yet. <Link href="/training/new" className="text-green-600 font-semibold">Log your first workout →</Link></div>
      )}
      <div className="space-y-3">
        {sessions.map(session => (
          <div key={session.id} className="card">
            <div className="flex justify-between items-start mb-2">
              <span className="font-semibold">{session.date}</span>
              <div className="flex gap-2">
                <Link href={`/training/${session.id}/edit`} className="text-sm text-green-600 hover:underline">Edit</Link>
                <button className="text-sm text-red-500 hover:underline" onClick={() => setToDelete(session.id)}>Delete</button>
              </div>
            </div>
            {session.exercises.map((ex, i) => {
              const best = ex.sets.reduce<number | null>((b, s) => s.e1rm !== null && (b === null || s.e1rm > b) ? s.e1rm : b, null)
              return (
                <div key={i} className="flex gap-3 text-sm">
                  <span className="font-medium w-40 truncate">{ex.name}</span>
                  <span className="text-gray-400 capitalize text-xs">{ex.muscleGroup}</span>
                  {best !== null && <span className="text-green-600 text-xs">best e1RM: {best.toFixed(1)} kg</span>}
                </div>
              )
            })}
            {session.notes && <p className="text-xs text-gray-400 mt-2">{session.notes}</p>}
          </div>
        ))}
      </div>
      <ConfirmDialog open={!!toDelete} title="Delete session?" message="This cannot be undone." confirmLabel="Delete" danger
        onConfirm={async () => { if (toDelete) { await deleteSession(toDelete); setToDelete(null) } }}
        onCancel={() => setToDelete(null)} />
    </div>
  )
}
