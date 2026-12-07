'use client'
import { useMemo, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import type { TrainingSession } from '@/types'

interface Props {
  sessions: TrainingSession[]
}

interface E1RMPoint {
  date: string
  e1rm: number
}

function buildExerciseMap(sessions: TrainingSession[]): Map<string, { name: string; points: E1RMPoint[] }> {
  const map = new Map<string, { name: string; points: E1RMPoint[] }>()

  for (const session of sessions) {
    for (const ex of session.exercises) {
      const best = ex.sets.reduce<number | null>((max, s) => {
        if (s.e1rm === null) return max
        return max === null || s.e1rm > max ? s.e1rm : max
      }, null)
      if (best === null) continue

      if (!map.has(ex.exerciseId)) {
        map.set(ex.exerciseId, { name: ex.name, points: [] })
      }
      map.get(ex.exerciseId)!.points.push({ date: session.date, e1rm: best })
    }
  }

  // Sort each exercise's points by date and keep only one point per date (best e1RM)
  for (const entry of map.values()) {
    const byDate = new Map<string, number>()
    for (const p of entry.points) {
      const prev = byDate.get(p.date)
      if (prev === undefined || p.e1rm > prev) byDate.set(p.date, p.e1rm)
    }
    entry.points = Array.from(byDate.entries())
      .map(([date, e1rm]) => ({ date, e1rm }))
      .sort((a, b) => a.date.localeCompare(b.date))
  }

  return map
}

export default function E1RMChart({ sessions }: Props) {
  const exerciseMap = useMemo(() => buildExerciseMap(sessions), [sessions])
  const exerciseIds = useMemo(() => Array.from(exerciseMap.keys()), [exerciseMap])

  const [selectedId, setSelectedId] = useState<string>('')

  // Pick first available exercise as default once data loads
  const effectiveId = selectedId || exerciseIds[0] || ''
  const entry = exerciseMap.get(effectiveId)

  if (exerciseIds.length === 0) return null

  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h3 className="font-semibold text-sm text-gray-600">e1RM Over Time</h3>
        <select
          value={effectiveId}
          onChange={e => setSelectedId(e.target.value)}
          className="input text-sm py-1 w-auto"
          aria-label="Select exercise"
        >
          {exerciseIds.map(id => (
            <option key={id} value={id}>{exerciseMap.get(id)!.name}</option>
          ))}
        </select>
      </div>

      {entry && entry.points.length >= 2 ? (
        <figure>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={entry.points}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis unit=" kg" tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => [`${v} kg`, 'Best e1RM']} />
              <Line
                type="monotone"
                dataKey="e1rm"
                stroke="#16a34a"
                strokeWidth={2}
                dot={{ r: 3 }}
                name="Best e1RM"
              />
            </LineChart>
          </ResponsiveContainer>
          <figcaption className="sr-only">
            Estimated one-rep max over time for {entry.name}
          </figcaption>
        </figure>
      ) : (
        <p className="text-sm text-gray-400">Need at least 2 sessions with this exercise to show a trend.</p>
      )}
    </div>
  )
}
