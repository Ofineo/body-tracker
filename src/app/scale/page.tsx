'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useScaleReadings } from '@/hooks/useScaleReadings'
import { deleteScaleReading } from '@/lib/db/scale'
import ConfirmDialog from '@/components/shared/ConfirmDialog'

export default function ScalePage() {
  const readings = useScaleReadings()
  const [del, setDel] = useState<string | null>(null)
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Scale History</h1>
        <Link href="/scale/new" className="btn-primary">+ New reading</Link>
      </div>
      {readings.length === 0 ? (
        <div className="card text-center text-gray-500 py-8">No scale readings yet. <Link href="/scale/new" className="text-green-600 font-semibold">Log your first →</Link></div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100"><tr>
              <th className="text-left text-xs text-gray-500 font-medium py-3 pl-4">Date</th>
              <th className="text-left text-xs text-gray-500 font-medium py-3 pr-3">Weight</th>
              <th className="text-left text-xs text-gray-500 font-medium py-3 pr-3">BF%</th>
              <th className="text-left text-xs text-gray-500 font-medium py-3 pr-3">Lean</th>
              <th className="text-left text-xs text-gray-500 font-medium py-3 pr-3">Std?</th>
              <th></th>
            </tr></thead>
            <tbody>{readings.map(r => (
              <tr key={r.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-2 pl-4 font-medium">{r.date}{r.time ? ` ${r.time}` : ''}</td>
                <td className="py-2 pr-3">{r.bodyWeightKg !== null ? `${r.bodyWeightKg} kg` : '—'}</td>
                <td className="py-2 pr-3">{r.bodyFatPct !== null ? `${r.bodyFatPct}%` : '—'}</td>
                <td className="py-2 pr-3">{r.leanMassKg !== null ? `${r.leanMassKg} kg` : '—'}</td>
                <td className="py-2 pr-3">{r.isStandardReading ? '✓' : '—'}</td>
                <td className="py-2 pr-4 flex gap-2">
                  <Link href={`/scale/${r.id}/edit`} className="text-green-600 hover:underline text-xs">Edit</Link>
                  <button className="text-red-500 hover:underline text-xs" onClick={() => setDel(r.id)}>Delete</button>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <ConfirmDialog open={!!del} title="Delete scale reading?" message="This will permanently remove this entry." confirmLabel="Delete" danger
        onConfirm={async () => { if (del) { await deleteScaleReading(del); setDel(null) } }} onCancel={() => setDel(null)} />
    </div>
  )
}
