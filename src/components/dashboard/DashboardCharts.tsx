'use client'
import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar } from 'recharts'
import type { CheckIn, TrainingSession, MuscleGroup } from '@/types'
import { allSevenDayAvgs } from '@/lib/calc/trends'
import { recoveryBaseline } from '@/lib/calc/recovery'
import { weeklyVolumeScore } from '@/lib/calc/muscleFocus'
import { subWeeks, subMonths, parseISO, format } from 'date-fns'
type Range = '4w' | '8w' | '6m' | 'all'
const RANGES = [{ label: '4 weeks', value: '4w' as Range }, { label: '8 weeks', value: '8w' as Range }, { label: '6 months', value: '6m' as Range }, { label: 'All time', value: 'all' as Range }]
function filterByRange<T extends { date: string }>(items: T[], range: Range): T[] {
  const now = new Date()
  const cut = range === '4w' ? subWeeks(now, 4) : range === '8w' ? subWeeks(now, 8) : range === '6m' ? subMonths(now, 6) : new Date(0)
  return items.filter(i => parseISO(i.date) >= cut)
}
export default function DashboardCharts({ checkIns, sessions }: { checkIns: CheckIn[]; sessions: TrainingSession[] }) {
  const [range, setRange] = useState<Range>('8w')
  const filtered = filterByRange(checkIns, range)
  const today = format(new Date(), 'yyyy-MM-dd')
  const avgs = filterByRange(allSevenDayAvgs(checkIns), range)
  const slB = recoveryBaseline(checkIns, today, 'sleepHours')
  const rhrB = recoveryBaseline(checkIns, today, 'rhr')
  const mgs: MuscleGroup[] = ['chest', 'back', 'shoulders', 'arms', 'core', 'quads', 'hamstrings', 'glutes', 'calves']
  const vol = weeklyVolumeScore(sessions, today)
  const wData = filtered.filter(c => c.bodyWeightKg !== null).map(c => ({ date: c.date, weight: c.bodyWeightKg, avg: avgs.find(a => a.date === c.date)?.avg ?? null }))
  const cData = filtered.filter(c => c.waistCm !== null || c.bodyFatPct !== null).map(c => ({ date: c.date, waist: c.waistCm, bodyFat: c.bodyFatPct }))
  const lData = filtered.filter(c => c.leanMassKg !== null).map(c => ({ date: c.date, leanMass: c.leanMassKg }))
  const rData = filtered.filter(c => c.sleepHours !== null || c.rhr !== null).map(c => ({ date: c.date, sleep: c.sleepHours, rhr: c.rhr, slB, rhrB }))
  const vData = mgs.map(mg => ({ group: mg, sets: vol[mg] ?? 0 }))
  return (
    <div className="space-y-6">
      <div className="flex gap-2 flex-wrap">
        {RANGES.map(r => <button key={r.value} onClick={() => setRange(r.value)} className={range === r.value ? 'px-3 py-1 rounded-lg text-sm font-medium bg-green-600 text-white' : 'px-3 py-1 rounded-lg text-sm font-medium bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'}>{r.label}</button>)}
      </div>
      {wData.length > 0 && <div className="card"><h3 className="font-semibold text-sm text-gray-600 mb-3">Body Weight</h3><ResponsiveContainer width="100%" height={200}><LineChart data={wData}><CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" /><XAxis dataKey="date" tick={{ fontSize: 10 }} /><YAxis unit=" kg" tick={{ fontSize: 11 }} /><Tooltip /><Legend /><Line type="monotone" dataKey="weight" stroke="#94a3b8" strokeWidth={1} dot={false} name="Weight" /><Line type="monotone" dataKey="avg" stroke="#16a34a" strokeWidth={2} dot={false} name="7-day avg" /></LineChart></ResponsiveContainer></div>}
      {cData.length > 0 && <div className="card"><h3 className="font-semibold text-sm text-gray-600 mb-3">Waist & Body Fat</h3><ResponsiveContainer width="100%" height={200}><LineChart data={cData}><CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" /><XAxis dataKey="date" tick={{ fontSize: 10 }} /><YAxis yAxisId="w" unit=" cm" tick={{ fontSize: 11 }} /><YAxis yAxisId="b" orientation="right" unit="%" tick={{ fontSize: 11 }} /><Tooltip /><Legend /><Line yAxisId="w" type="monotone" dataKey="waist" stroke="#f59e0b" strokeWidth={2} dot={false} name="Waist (cm)" /><Line yAxisId="b" type="monotone" dataKey="bodyFat" stroke="#ef4444" strokeWidth={2} dot={false} name="Body Fat %" /></LineChart></ResponsiveContainer></div>}
      {lData.length > 0 && <div className="card"><h3 className="font-semibold text-sm text-gray-600 mb-3">Lean Mass</h3><ResponsiveContainer width="100%" height={180}><LineChart data={lData}><CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" /><XAxis dataKey="date" tick={{ fontSize: 10 }} /><YAxis unit=" kg" tick={{ fontSize: 11 }} /><Tooltip /><Line type="monotone" dataKey="leanMass" stroke="#6366f1" strokeWidth={2} dot={false} name="Lean Mass (kg)" /></LineChart></ResponsiveContainer></div>}
      <div className="card"><h3 className="font-semibold text-sm text-gray-600 mb-3">Weekly Volume (Hard Sets)</h3><ResponsiveContainer width="100%" height={180}><BarChart data={vData}><CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" /><XAxis dataKey="group" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="sets" fill="#16a34a" name="Hard sets" /></BarChart></ResponsiveContainer></div>
      {rData.length > 0 && <div className="card"><h3 className="font-semibold text-sm text-gray-600 mb-3">Sleep & Resting HR</h3><ResponsiveContainer width="100%" height={200}><LineChart data={rData}><CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" /><XAxis dataKey="date" tick={{ fontSize: 10 }} /><YAxis yAxisId="s" unit=" h" tick={{ fontSize: 11 }} /><YAxis yAxisId="r" orientation="right" unit=" bpm" tick={{ fontSize: 11 }} /><Tooltip /><Legend /><Line yAxisId="s" type="monotone" dataKey="sleep" stroke="#8b5cf6" strokeWidth={2} dot={false} name="Sleep (h)" /><Line yAxisId="r" type="monotone" dataKey="rhr" stroke="#ec4899" strokeWidth={2} dot={false} name="RHR (bpm)" /></LineChart></ResponsiveContainer></div>}
    </div>
  )
}
