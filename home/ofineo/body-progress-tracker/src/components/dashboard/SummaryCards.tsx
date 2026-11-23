'use client'
import type { CheckIn } from '@/types'
import { sevenDayAvgWeight } from '@/lib/calc/trends'
import { format } from 'date-fns'
import Link from 'next/link'

function Card({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card flex flex-col gap-1">
      <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</span>
      <span className="text-2xl font-bold text-gray-900">{value}</span>
      {sub && <span className="text-xs text-gray-400">{sub}</span>}
    </div>
  )
}

export default function SummaryCards({ checkIns }: { checkIns: CheckIn[] }) {
  const today = format(new Date(), 'yyyy-MM-dd')
  const latest = [...checkIns].sort((a, b) => b.date.localeCompare(a.date))[0]
  const avgWeight = sevenDayAvgWeight(checkIns, today)

  if (!latest) return (
    <div className="card text-center text-gray-500 py-8">
      No check-ins yet. <Link href="/check-in" className="text-green-600 font-semibold">Log your first check-in →</Link>
    </div>
  )

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      <Card label="Weight (7d avg)" value={avgWeight !== null ? `${avgWeight} kg` : `${latest.bodyWeightKg ?? '—'} kg`} sub={avgWeight !== null ? '7-day average' : 'Last recorded'} />
      <Card label="Waist" value={latest.waistCm !== null ? `${latest.waistCm} cm` : '—'} sub={`as of ${latest.date}`} />
      <Card label="Body Fat" value={latest.bodyFatPct !== null ? `${latest.bodyFatPct}%` : '—'} sub={latest.bodyFatPct !== null ? '±3.5% estimate' : 'Need 3-site skinfold'} />
      <Card label="Lean Mass" value={latest.leanMassKg !== null ? `${latest.leanMassKg} kg` : '—'} />
      <Card label="Waist/Height" value={latest.waistToHeightRatio !== null ? latest.waistToHeightRatio.toFixed(3) : '—'} />
    </div>
  )
}
