'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useCheckIns } from '@/hooks/useCheckIns'
import { deleteCheckIn } from '@/lib/db/checkins'
import { differenceInDays, parseISO } from 'date-fns'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
type SK = 'date' | 'bodyWeightKg' | 'bodyFatPct' | 'leanMassKg' | 'waistCm' | 'sleepHours' | 'rhr'
export default function HistoryPage() {
  const checkIns = useCheckIns()
  const [sk, setSk] = useState<SK>('date')
  const [sd, setSd] = useState<'asc' | 'desc'>('desc')
  const [del, setDel] = useState<string | null>(null)
  const sorted = [...checkIns].sort((a, b) => a.date.localeCompare(b.date))
  let hasGap = false
  for (let i = 1; i < sorted.length; i++) if (differenceInDays(parseISO(sorted[i].date), parseISO(sorted[i - 1].date)) > 14) { hasGap = true; break }
  function toggle(k: SK) { if (sk === k) setSd(d => d === 'asc' ? 'desc' : 'asc'); else { setSk(k); setSd('asc') } }
  const displayed = [...checkIns].sort((a, b) => { const av = a[sk] ?? 0, bv = b[sk] ?? 0; return sd === 'asc' ? (av < bv ? -1 : 1) : (av > bv ? -1 : 1) })
  const TH = ({ l, k }: { l: string; k: SK }) => <th className="text-left text-xs text-gray-500 font-medium pb-2 cursor-pointer hover:text-gray-700" onClick={() => toggle(k)}>{l} {sk === k ? (sd === 'asc' ? '↑' : '↓') : ''}</th>
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">History</h1>
      {hasGap && <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-3 text-sm">⚠ Gap of more than 14 days between some check-ins.</div>}
      {checkIns.length === 0 ? <div className="card text-center text-gray-500 py-8">No check-ins yet. <Link href="/check-in" className="text-green-600 font-semibold">Log your first →</Link></div> : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100"><tr>
              <th className="text-left text-xs text-gray-500 font-medium pb-2 pl-4 pt-3 cursor-pointer hover:text-gray-700" onClick={() => toggle('date')}>Date {sk === 'date' ? (sd === 'asc' ? '↑' : '↓') : ''}</th>
              <TH l="Weight" k="bodyWeightKg" /><TH l="BF%" k="bodyFatPct" /><TH l="Lean" k="leanMassKg" /><TH l="Waist" k="waistCm" /><TH l="Sleep" k="sleepHours" /><TH l="RHR" k="rhr" /><th></th>
            </tr></thead>
            <tbody>{displayed.map(c => (
              <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-2 pl-4 font-medium">{c.date}</td>
                <td className="py-2 pr-3">{c.bodyWeightKg ?? '—'}</td>
                <td className="py-2 pr-3">{c.bodyFatPct !== null ? `${c.bodyFatPct}%` : '—'}</td>
                <td className="py-2 pr-3">{c.leanMassKg !== null ? `${c.leanMassKg} kg` : '—'}</td>
                <td className="py-2 pr-3">{c.waistCm ?? '—'}</td>
                <td className="py-2 pr-3">{c.sleepHours ?? '—'}</td>
                <td className="py-2 pr-3">{c.rhr ?? '—'}</td>
                <td className="py-2 pr-4 flex gap-2"><Link href={`/check-in/${c.id}/edit`} className="text-green-600 hover:underline text-xs">Edit</Link><button className="text-red-500 hover:underline text-xs" onClick={() => setDel(c.id)}>Delete</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <ConfirmDialog open={!!del} title="Delete check-in?" message="This will permanently remove this entry." confirmLabel="Delete" danger onConfirm={async () => { if (del) { await deleteCheckIn(del); setDel(null) } }} onCancel={() => setDel(null)} />
    </div>
  )
}
