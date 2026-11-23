'use client'
import { useState } from 'react'
import { exportJSON, importJSON } from '@/lib/export/json'
import { exportCSV } from '@/lib/export/csv'
import ConfirmDialog from '@/components/shared/ConfirmDialog'

function download(content: string, filename: string, type: string) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([content], { type })), download: filename })
  a.click(); URL.revokeObjectURL(a.href)
}

export default function ExportPage() {
  const [importRaw, setImportRaw] = useState<string | null>(null)
  const [preview, setPreview] = useState<{ added: number } | null>(null)
  const [confirm, setConfirm] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return
    setError(null)
    try {
      const raw = await file.text()
      const data = JSON.parse(raw)
      setImportRaw(raw)
      setPreview({ added: (data.checkIns?.length ?? 0) + (data.trainingSessions?.length ?? 0) })
    } catch { setError('Invalid JSON file.') }
  }

  async function handleImport() {
    if (!importRaw) return
    try {
      const { added, replaced } = await importJSON(importRaw)
      setResult(`Import complete: ${added} records added, ${replaced} replaced.`)
      setPreview(null); setImportRaw(null); setConfirm(false)
    } catch { setError('Import failed.') }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Export & Import</h1>
      <div className="card space-y-3">
        <h2 className="font-semibold">Export</h2>
        <div className="flex gap-3 flex-wrap">
          <button className="btn-primary" onClick={async () => download(await exportJSON(), `body-tracker-${new Date().toISOString().slice(0,10)}.json`, 'application/json')}>Download JSON backup</button>
          <button className="btn-secondary" onClick={async () => download(await exportCSV(), `body-tracker-${new Date().toISOString().slice(0,10)}.csv`, 'text/csv')}>Download CSV</button>
        </div>
      </div>
      <div className="card space-y-3">
        <h2 className="font-semibold">Import JSON backup</h2>
        <input type="file" accept=".json" className="text-sm" onChange={handleFileChange} />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        {preview && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-sm space-y-2">
            <p>Ready to import <strong>{preview.added}</strong> records.</p>
            <button className="btn-primary" onClick={() => setConfirm(true)}>Confirm import</button>
          </div>
        )}
        {result && <p className="text-green-700 text-sm font-medium">{result}</p>}
      </div>
      <ConfirmDialog open={confirm} title="Import data?" message={`This will add or replace ${preview?.added} records.`} confirmLabel="Import" onConfirm={handleImport} onCancel={() => setConfirm(false)} />
    </div>
  )
}
