'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { format } from 'date-fns'
import Link from 'next/link'
import { upsertQuickLog, getCheckInByDate } from '@/lib/db/checkins'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
interface F { w: string; s: string; sc: string; r: string }
export default function QuickLog() {
  const [saved, setSaved] = useState(false)
  const [pending, setPending] = useState<null | { w: number | null; s: number | null; sc: number | null; r: number | null }>(null)
  const { register, handleSubmit, reset } = useForm<F>()
  const today = format(new Date(), 'yyyy-MM-dd')
  function parse(v: F) { return { w: v.w ? parseFloat(v.w.replace(',', '.')) : null, s: v.s ? parseFloat(v.s.replace(',', '.')) : null, sc: v.sc ? parseInt(v.sc) : null, r: v.r ? parseInt(v.r) : null } }
  async function onSubmit(v: F) {
    const f = parse(v)
    const ex = await getCheckInByDate(today)
    if (ex && ((f.w !== null && ex.bodyWeightKg !== null) || (f.s !== null && ex.sleepHours !== null) || (f.r !== null && ex.rhr !== null))) { setPending(f); return }
    await doSave(f)
  }
  async function doSave(f: { w: number | null; s: number | null; sc: number | null; r: number | null }) {
    await upsertQuickLog(today, { bodyWeightKg: f.w, sleepHours: f.s, sleepScore: f.sc, rhr: f.r })
    reset(); setSaved(true); setTimeout(() => setSaved(false), 2000)
  }
  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="card">
        <h2 className="font-semibold text-sm text-gray-500 uppercase tracking-wide mb-3">Quick Log — {today}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div><label className="label" htmlFor="qlw">Weight (kg)</label><input id="qlw" className="input" placeholder="e.g. 82.5" {...register('w')} /></div>
          <div><label className="label" htmlFor="qls">Sleep (h)</label><input id="qls" className="input" placeholder="e.g. 7.5" {...register('s')} /></div>
          <div><label className="label" htmlFor="qlsc">Sleep score</label><input id="qlsc" className="input" placeholder="0–100" {...register('sc')} /></div>
          <div><label className="label" htmlFor="qlr">RHR (bpm)</label><input id="qlr" className="input" placeholder="e.g. 55" {...register('r')} /></div>
        </div>
        <div className="mt-3 flex items-center gap-3 flex-wrap">
          <button type="submit" className="btn-primary">Save</button>
          {saved && <span className="text-sm text-green-600 font-medium">✓ Saved</span>}
          <Link href="/scale/new" className="text-sm text-green-600 font-medium hover:underline ml-auto">+ Log scale reading</Link>
        </div>
      </form>
      <ConfirmDialog open={!!pending} title="Replace existing values?" message="Some values already exist for today. This will replace them." confirmLabel="Replace"
        onConfirm={async () => { if (pending) { await doSave(pending); setPending(null) } }} onCancel={() => setPending(null)} />
    </>
  )
}
