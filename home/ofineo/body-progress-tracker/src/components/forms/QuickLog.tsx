'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { format } from 'date-fns'
import { upsertQuickLog, getCheckInByDate } from '@/lib/db/checkins'
import ConfirmDialog from '@/components/shared/ConfirmDialog'

interface FormValues { bodyWeightKg: string; sleepHours: string; sleepScore: string; rhr: string }

export default function QuickLog() {
  const [saved, setSaved] = useState(false)
  const [pending, setPending] = useState<null | ReturnType<typeof parseFields>>(null)
  const { register, handleSubmit, reset } = useForm<FormValues>()
  const today = format(new Date(), 'yyyy-MM-dd')

  function parseFields(v: FormValues) {
    return {
      bodyWeightKg: v.bodyWeightKg ? parseFloat(v.bodyWeightKg.replace(',', '.')) : null,
      sleepHours: v.sleepHours ? parseFloat(v.sleepHours.replace(',', '.')) : null,
      sleepScore: v.sleepScore ? parseInt(v.sleepScore) : null,
      rhr: v.rhr ? parseInt(v.rhr) : null,
    }
  }

  async function onSubmit(v: FormValues) {
    const fields = parseFields(v)
    const existing = await getCheckInByDate(today)
    if (existing && (
      (fields.bodyWeightKg !== null && existing.bodyWeightKg !== null) ||
      (fields.sleepHours !== null && existing.sleepHours !== null) ||
      (fields.rhr !== null && existing.rhr !== null)
    )) { setPending(fields); return }
    await doSave(fields)
  }

  async function doSave(fields: ReturnType<typeof parseFields>) {
    await upsertQuickLog(today, fields)
    reset(); setSaved(true); setTimeout(() => setSaved(false), 2000)
  }

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="card">
        <h2 className="font-semibold text-sm text-gray-500 uppercase tracking-wide mb-3">Quick Log — {today}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div><label className="label" htmlFor="ql-w">Weight (kg)</label><input id="ql-w" className="input" placeholder="e.g. 82.5" {...register('bodyWeightKg')} /></div>
          <div><label className="label" htmlFor="ql-s">Sleep (h)</label><input id="ql-s" className="input" placeholder="e.g. 7.5" {...register('sleepHours')} /></div>
          <div><label className="label" htmlFor="ql-sc">Sleep score</label><input id="ql-sc" className="input" placeholder="0–100" {...register('sleepScore')} /></div>
          <div><label className="label" htmlFor="ql-r">RHR (bpm)</label><input id="ql-r" className="input" placeholder="e.g. 55" {...register('rhr')} /></div>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <button type="submit" className="btn-primary">Save</button>
          {saved && <span className="text-sm text-green-600 font-medium">✓ Saved</span>}
        </div>
      </form>
      <ConfirmDialog
        open={!!pending}
        title="Replace existing values?"
        message="Some values already exist for today. This will replace them."
        confirmLabel="Replace"
        onConfirm={async () => { if (pending) { await doSave(pending); setPending(null) } }}
        onCancel={() => setPending(null)}
      />
    </>
  )
}
