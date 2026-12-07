'use client'
import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar } from 'recharts'
import type { CheckIn, TrainingSession, MuscleGroup } from '@/types'
import { allSevenDayAvgs } from '@/lib/calc/trends'
import { recoveryBaseline } from '@/lib/calc/recovery'
import { weeklyVolumeScore } from '@/lib/calc/muscleFocus'
import { subWeeks, subMonths, parseISO, format } from 'date-fns'
import LimbSiteChart from './LimbSiteChart'
import E1RMChart from './E1RMChart'

type Range = '4w' | '8w' | '6m' | 'all'
const RANGES: { label: string; value: Range }[] = [
  { label: '4 weeks', value: '4w' }, { label: '8 weeks', value: '8w' },
  { label: '6 months', value: '6m' }, { label: 'All time', value: 'all' },
]

function filterByRange<T extends { date: string }>(items: T[], range: Range): T[] {
  const now = new Date()
  const cutoff = range === '4w' ? subWeeks(now, 4) : range === '8w' ? subWeeks(now, 8) : range === '6m' ? subMonths(now, 6) : new Date(0)
  return items.filter(i => parseISO(i.date) >= cutoff)
}

export default function DashboardCharts({ checkIns, sessions }: { checkIns: CheckIn[]; sessions: TrainingSession[] }) {
  const [range, setRange] = useState<Range>('8w')
  const filtered = filterByRange(checkIns, range)
  const today = format(new Date(), 'yyyy-MM-dd')
  const avgs = allSevenDayAvgs(checkIns)
  const filteredAvgs = filterByRange(avgs, range)
  const sleepBaseline = recoveryBaseline(checkIns, today, 'sleepHours')
  const rhrBaseline = recoveryBaseline(checkIns, today, 'rhr')
  const volumeScore = weeklyVolumeScore(sessions, today)
  const muscleGroups: MuscleGroup[] = ['chest','back','shoulders','arms','core','quads','hamstrings','glutes','calves']

  const weightData = filtered.filter(c => c.bodyWeightKg !== null).map(c => ({
    date: c.date, weight: c.bodyWeightKg, avg: filteredAvgs.find(a => a.date === c.date)?.avg ?? null,
  }))
  const compositionData = filtered.filter(c => c.waistCm !== null || c.bodyFatPct !== null).map(c => ({ date: c.date, waist: c.waistCm, bodyFat: c.bodyFatPct }))
  const leanData = filtered.filter(c => c.leanMassKg !== null).map(c => ({ date: c.date, leanMass: c.leanMassKg }))
  const recoveryData = filtered.filter(c => c.sleepHours !== null || c.rhr !== null).map(c => ({ date: c.date, sleep: c.sleepHours, rhr: c.rhr, sleepBaseline, rhrBaseline }))
  const volumeChartData = muscleGroups.map(mg => ({ group: mg, sets: volumeScore[mg] ?? 0 }))

  return (
    <div className="space-y-6">
      <div className="flex gap-2 flex-wrap">
        {RANGES.map(r => (
          <button key={r.value} onClick={() => setRange(r.value)} className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${range === r.value ? 'bg-green-600 text-white' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'}`}>{r.label}</button>
        ))}
      </div>

      {weightData.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-sm text-gray-600 mb-3">Body Weight</h3>
          <figure>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={weightData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis unit=" kg" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="weight" stroke="#94a3b8" strokeWidth={1} dot={false} name="Weight" />
                <Line type="monotone" dataKey="avg" stroke="#16a34a" strokeWidth={2} dot={false} name="7-day avg" />
              </LineChart>
            </ResponsiveContainer>
            <figcaption className="sr-only">Body weight over time with 7-day rolling average</figcaption>
          </figure>
        </div>
      )}

      {compositionData.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-sm text-gray-600 mb-3">Waist & Body Fat</h3>
          <figure>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={compositionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis yAxisId="waist" unit=" cm" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="bf" orientation="right" unit="%" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line yAxisId="waist" type="monotone" dataKey="waist" stroke="#f59e0b" strokeWidth={2} dot={false} name="Waist (cm)" />
                <Line yAxisId="bf" type="monotone" dataKey="bodyFat" stroke="#ef4444" strokeWidth={2} dot={false} name="Body Fat %" />
              </LineChart>
            </ResponsiveContainer>
            <figcaption className="sr-only">Waist and body fat over time</figcaption>
          </figure>
        </div>
      )}

      {leanData.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-sm text-gray-600 mb-3">Lean Mass</h3>
          <figure>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={leanData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis unit=" kg" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="leanMass" stroke="#6366f1" strokeWidth={2} dot={false} name="Lean Mass (kg)" />
              </LineChart>
            </ResponsiveContainer>
            <figcaption className="sr-only">Lean mass over time</figcaption>
          </figure>
        </div>
      )}

      <div className="card">
        <h3 className="font-semibold text-sm text-gray-600 mb-3">Weekly Volume (Hard Sets)</h3>
        <figure>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={volumeChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="group" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="sets" fill="#16a34a" name="Hard sets" />
            </BarChart>
          </ResponsiveContainer>
          <figcaption className="sr-only">Weekly training volume in hard sets per muscle group</figcaption>
        </figure>
      </div>

      {recoveryData.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-sm text-gray-600 mb-3">Sleep & Resting HR</h3>
          <figure>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={recoveryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis yAxisId="sleep" unit=" h" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="rhr" orientation="right" unit=" bpm" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line yAxisId="sleep" type="monotone" dataKey="sleep" stroke="#8b5cf6" strokeWidth={2} dot={false} name="Sleep (h)" />
                {sleepBaseline && <Line yAxisId="sleep" type="monotone" dataKey="sleepBaseline" stroke="#c4b5fd" strokeDasharray="4 2" dot={false} name="Sleep baseline" />}
                <Line yAxisId="rhr" type="monotone" dataKey="rhr" stroke="#ec4899" strokeWidth={2} dot={false} name="RHR (bpm)" />
                {rhrBaseline && <Line yAxisId="rhr" type="monotone" dataKey="rhrBaseline" stroke="#fbcfe8" strokeDasharray="4 2" dot={false} name="RHR baseline" />}
              </LineChart>
            </ResponsiveContainer>
            <figcaption className="sr-only">Sleep and resting heart rate over time with 28-day baseline</figcaption>
          </figure>
        </div>
      )}

      <LimbSiteChart checkIns={filtered} />
      <E1RMChart sessions={filterByRange(sessions, range)} />
    </div>
  )
}
