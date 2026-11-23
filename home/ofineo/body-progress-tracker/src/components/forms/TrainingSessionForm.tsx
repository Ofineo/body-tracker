'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { v4 as uuidv4 } from 'uuid'
import { saveSession, updateSession, saveExercise } from '@/lib/db/training'
import { useSavedExercises } from '@/hooks/useTraining'
import { calcE1RM, isHardSet } from '@/lib/calc/e1rm'
import type { TrainingSession, ExerciseEntry, SetEntry, MuscleGroup } from '@/types'
import { MUSCLE_GROUPS } from '@/types'

function emptySet(): SetEntry { return { reps: null, loadKg: null, tempo: null, rpe: null, e1rm: null, isHardSet: true } }

export default function TrainingSessionForm({ existing }: { existing?: TrainingSession }) {
  const router = useRouter()
  const savedExercises = useSavedExercises()
  const [date, setDate] = useState(existing?.date ?? format(new Date(), 'yyyy-MM-dd'))
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [exercises, setExercises] = useState<ExerciseEntry[]>(existing?.exercises ?? [])
  const [error, setError] = useState<string | null>(null)

  function addExercise() {
    setExercises(p => [...p, { exerciseId: uuidv4(), name: '', muscleGroup: 'chest', sets: [emptySet()] }])
  }
  function updateExercise(i: number, patch: Partial<ExerciseEntry>) {
    setExercises(p => p.map((e, j) => j === i ? { ...e, ...patch } : e))
  }
  function removeExercise(i: number) { setExercises(p => p.filter((_, j) => j !== i)) }
  function addSet(ei: number) { setExercises(p => p.map((e, j) => j === ei ? { ...e, sets: [...e.sets, emptySet()] } : e)) }
  function updateSet(ei: number, si: number, patch: Partial<SetEntry>) {
    setExercises(p => p.map((e, j) => {
      if (j !== ei) return e
      return { ...e, sets: e.sets.map((s, k) => {
        if (k !== si) return s
        const u = { ...s, ...patch }
        u.e1rm = calcE1RM(u.loadKg, u.reps)
        u.isHardSet = isHardSet(u.rpe)
        return u
      })}
    }))
  }
  function removeSet(ei: number, si: number) {
    setExercises(p => p.map((e, j) => j === ei ? { ...e, sets: e.sets.filter((_, k) => k !== si) } : e))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      for (const ex of exercises) if (ex.name.trim()) await saveExercise(ex.name.trim(), ex.muscleGroup)
      if (existing) await updateSession(existing.id, { date, exercises, notes })
      else await saveSession({ date, exercises, notes })
      router.push('/training')
    } catch { setError('Failed to save. Please try again.') }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">{error}</div>}
      <div className="card">
        <label className="label" htmlFor="ts-date">Date</label>
        <input id="ts-date" type="date" className="input" value={date} onChange={e => setDate(e.target.value)} required />
      </div>

      {exercises.map((ex, ei) => (
        <div key={ex.exerciseId} className="card space-y-3">
          <div className="flex gap-2 flex-wrap">
            <div className="flex-1 min-w-40">
              <label className="label">Exercise</label>
              <input className="input" list={`el-${ei}`} value={ex.name} onChange={e => updateExercise(ei, { name: e.target.value })} placeholder="e.g. Bench Press" />
              <datalist id={`el-${ei}`}>{savedExercises.map(s => <option key={s.id} value={s.name} />)}</datalist>
            </div>
            <div>
              <label className="label">Muscle group</label>
              <select className="input" value={ex.muscleGroup} onChange={e => updateExercise(ei, { muscleGroup: e.target.value as MuscleGroup })}>
                {MUSCLE_GROUPS.map(mg => <option key={mg} value={mg}>{mg}</option>)}
              </select>
            </div>
            <button type="button" className="btn-danger self-end text-sm" onClick={() => removeExercise(ei)}>Remove</button>
          </div>
          <table className="w-full text-sm">
            <thead><tr className="text-gray-500 text-xs"><th className="text-left pb-1">Reps</th><th className="text-left pb-1">Load (kg)</th><th className="text-left pb-1">Tempo</th><th className="text-left pb-1">RPE</th><th className="text-left pb-1">e1RM</th><th></th></tr></thead>
            <tbody>
              {ex.sets.map((set, si) => (
                <tr key={si}>
                  <td className="pr-2 py-1"><input className="input w-16" type="number" min={1} value={set.reps ?? ''} onChange={e => updateSet(ei, si, { reps: e.target.value ? parseInt(e.target.value) : null })} /></td>
                  <td className="pr-2 py-1"><input className="input w-20" type="number" step="0.5" value={set.loadKg ?? ''} onChange={e => updateSet(ei, si, { loadKg: e.target.value ? parseFloat(e.target.value) : null })} /></td>
                  <td className="pr-2 py-1"><input className="input w-20" value={set.tempo ?? ''} onChange={e => updateSet(ei, si, { tempo: e.target.value || null })} placeholder="3-1-2" /></td>
                  <td className="pr-2 py-1"><input className="input w-16" type="number" min={1} max={10} value={set.rpe ?? ''} onChange={e => updateSet(ei, si, { rpe: e.target.value ? parseFloat(e.target.value) : null })} /></td>
                  <td className="pr-2 py-1 text-gray-500">{set.e1rm?.toFixed(1) ?? '—'}</td>
                  <td><button type="button" className="text-red-400 hover:text-red-600 text-xs" onClick={() => removeSet(ei, si)}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <button type="button" className="btn-secondary text-sm" onClick={() => addSet(ei)}>+ Add set</button>
        </div>
      ))}

      <button type="button" className="btn-secondary w-full" onClick={addExercise}>+ Add exercise</button>
      <div className="card">
        <label className="label" htmlFor="ts-notes">Notes</label>
        <textarea id="ts-notes" className="input resize-none" rows={2} value={notes} onChange={e => setNotes(e.target.value)} />
      </div>
      <div className="flex gap-3">
        <button type="submit" className="btn-primary">{existing ? 'Save changes' : 'Save session'}</button>
        <button type="button" className="btn-secondary" onClick={() => router.back()}>Cancel</button>
      </div>
    </form>
  )
}
