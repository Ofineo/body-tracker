'use client'
import type { StatusResult } from '@/lib/calc/progressStatus'

const COLORS: Record<string, string> = {
  'Progressing': 'bg-green-50 text-green-800 border-green-200',
  'Flat': 'bg-amber-50 text-amber-800 border-amber-200',
  'Losing strength': 'bg-red-50 text-red-800 border-red-200',
  'Not enough data': 'bg-gray-50 text-gray-600 border-gray-200',
}

export default function StatusCard({ result }: { result: StatusResult }) {
  return (
    <div className={`card border ${COLORS[result.status] ?? COLORS['Not enough data']}`}>
      <span className="font-bold text-lg">{result.status}</span>
      <p className="text-sm mt-1 mb-2">{result.reason}</p>
      <p className="text-sm font-medium">💡 {result.suggestion}</p>
      {result.recoveryContext && <p className="text-xs mt-2 opacity-80">Recovery note: {result.recoveryContext}</p>}
    </div>
  )
}
