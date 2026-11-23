'use client'
import { useState } from 'react'
import { exportJSON, importJSON } from '@/lib/export/json'
import { exportCSV } from '@/lib/export/csv'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
function dl(content: string, filename: string, type: string) { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([content], { type })), download: filename }); a.click(); URL.revokeObjectURL(a.href) }
export default function ExportPage() {
  const [raw, setRaw] = useState<string | null>(null), [preview, setPreview] = useState<number | null>(null)
  const [confirm, setConfirm] = useState(false), [result, setResult] = useState<string | null>(null), [err, setErr] = useState<string | null>(null)
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return; setErr(null)
    try { const r = await f.text(); const d = JSON.parse(r); setRaw(r); setPreview((d.checkIns?.length ?? 0) + (d.trainingSessions?.length ?? 0)) } catch { setErr('Invalid JSON file.') }
  }
  async function doImport() {
    if (!raw) return
    try { const { added, replaced } = await importJSON(raw); setResult(`Import complete: ${added} added, ${replaced} replaced.`); setRaw(null); setPreview(null); setConfirm(false) }
    catch { setErr('Import failed.') }
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Export & Import</h1>
      <div className="card space-y-3"><h2 className="font-semibold">Export</h2><div className="flex gap-3 flex-wrap">
        <button className="btn-primary" onClick={async () => dl(await exportJSON(), `body-tracker-${new Date().toISOString().slice(0, 10)}.json`, 'application/json')}>Download JSON backup</button>
        <button className="btn-secondary" onClick={async () => dl(await exportCSV(), `body-tracker-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv')}>Download CSV</button>
      </div></div>
      <div className="card space-y-3"><h2 className="font-semibold">Import JSON backup</h2>
        <input type="file" accept=".json" className="text-sm" onChange={onFile} />
        {err && <p className="text-red-600 text-sm">{err}</p>}
        {preview !== null && <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-sm space-y-2"><p>Ready to import <strong>{preview}</strong> records.</p><button className="btn-primary" onClick={() => setConfirm(true)}>Confirm import</button></div>}
        {result && <p className="text-green-700 text-sm font-medium">{result}</p>}
      </div>
      <ConfirmDialog open={confirm} title="Import data?" message={`This will add or replace ${preview} records.`} confirmLabel="Import" onConfirm={doImport} onCancel={() => setConfirm(false)} />
    </div>
  )
}
