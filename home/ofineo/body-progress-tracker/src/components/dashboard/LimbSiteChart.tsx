'use client'
import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import type { CheckIn } from '@/types'

type LimbSite = {
  key: keyof CheckIn
  label: string
  color: string
}

const SITES: LimbSite[] = [
  { key: 'thighLeftCm',           label: 'Thigh L',      color: '#6366f1' },
  { key: 'thighRightCm',          label: 'Thigh R',      color: '#818cf8' },
  { key: 'calfLeftCm',            label: 'Calf L',       color: '#14b8a6' },
  { key: 'calfRightCm',           label: 'Calf R',       color: '#2dd4bf' },
  { key: 'upperArmFlexedLeftCm',  label: 'Arm (flex) L', color: '#f59e0b' },
  { key: 'upperArmFlexedRightCm', label: 'Arm (flex) R', color: '#fbbf24' },
  { key: 'chestCm',               label: 'Chest',        color: '#ec4899' },
  { key: 'hipsCm',                label: 'Hips',         color: '#a78bfa' },
  { key: 'neckCm',                label: 'Neck',         color: '#34d399' },
]

export default function LimbSiteChart({ checkIns }: { checkIns: CheckIn[] }) {
  const [active, setActive] = useState<Set<keyof CheckIn>>(
    new Set(['thighLeftCm', 'upperArmFlexedLeftCm', 'calfLeftCm'])
  )

  function toggle(key: keyof CheckIn) {
    setActive(prev => {
      const next = new Set(prev)
      next.has(key) ? next.delete(key) : next.add(key)
      return next
    })
  }

  // Only include check-ins that have at least one active site value
  const data = checkIns
    .filter(c => SITES.some(s => active.has(s.key) && c[s.key] !== null))
    .map(c => {
      const row: Record<string, string | number | null> = { date: c.date }
      for (const s of SITES) row[s.key as string] = c[s.key] as number | null
      return row
    })

  if (data.length === 0) return null

  return (
    <div className="card space-y-3">
      <h3 className="font-semibold text-sm text-gray-600">Limb &amp; Site Measurements</h3>

      {/* Toggle buttons */}
      <div className="flex flex-wrap gap-2">
        {SITES.map(s => (
          <button
            key={s.key as string}
            onClick={() => toggle(s.key)}
            style={{ borderColor: s.color, color: active.has(s.key) ? '#fff' : s.color, backgroundColor: active.has(s.key) ? s.color : 'transparent' }}
            className="px-2 py-0.5 rounded-full text-xs font-medium border transition-colors"
          >
            {s.label}
          </button>
        ))}
      </div>

      <figure>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 10 }} />
            <YAxis unit=" cm" tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            {SITES.filter(s => active.has(s.key)).map(s => (
              <Line
                key={s.key as string}
                type="monotone"
                dataKey={s.key as string}
                stroke={s.color}
                strokeWidth={2}
                dot={false}
                name={s.label}
                connectNulls
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
        <figcaption className="sr-only">Limb and site measurements over time. Toggle individual sites using the buttons above.</figcaption>
      </figure>
    </div>
  )
}
