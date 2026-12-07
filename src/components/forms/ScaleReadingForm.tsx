'use client'
import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { saveScaleReading, updateScaleReading } from '@/lib/db/scale'
import type { ScaleReading } from '@/types'

type F = Record<string, string>
const pf = (v: string | undefined) => v && v.trim() ? parseFloat(v.replace(',', '.')) : null
const pi = (v: string | undefined) => v && v.trim() ? parseInt(v) : null
const RANGES: Record<string, [number, number]> = { bodyWeightKg:[40,200], bodyFatPct:[3,60], fatMassKg:[2,100], leanMassKg:[20,150], muscleMassKg:[10,120], bodyWaterPct:[30,80] }
const DRAFT_KEY = 'draft:scale'

export default function ScaleReadingForm({ existing }: { existing?: ScaleReading }) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [rangeWarnings, setRangeWarnings] = useState<string[]>([])
  const [pendingSubmit, setPendingSubmit] = useState<F | null>(null)
  const { register, handleSubmit, watch, reset } = useForm<F>({
    defaultValues: {
      date: existing?.date ?? format(new Date(), 'yyyy-MM-dd'), time: existing?.time ?? '',
      bodyWeightKg: existing?.bodyWeightKg?.toString() ?? '', bodyFatPct: existing?.bodyFatPct?.toString() ?? '',
      fatMassKg: existing?.fatMassKg?.toString() ?? '', leanMassKg: existing?.leanMassKg?.toString() ?? '',
      muscleMassKg: existing?.muscleMassKg?.toString() ?? '', boneMassKg: existing?.boneMassKg?.toString() ?? '',
      bodyWaterPct: existing?.bodyWaterPct?.toString() ?? '', visceralFatRating: existing?.visceralFatRating?.toString() ?? '',
      metabolicAge: existing?.metabolicAge?.toString() ?? '', isStandardReading: existing !== undefined ? (existing.isStandardReading ? 'true' : 'false') : 'true',
      notes: existing?.notes ?? '',
    },
  })
  const values = watch()
  useEffect(() => { if (existing) return; try { localStorage.setItem(DRAFT_KEY, JSON.stringify(values)) } catch {} }, [values, existing])
  useEffect(() => { if (existing) return; try { const d = localStorage.getItem(DRAFT_KEY); if (d) reset(JSON.parse(d)) } catch {} }, [])

  function getWarnings(v: F): string[] {
    const w: string[] = []
    const checks: [string, number|null, string][] = [
      ['bodyWeightKg',pf(v.bodyWeightKg),'Body weight'],['bodyFatPct',pf(v.bodyFatPct),'Body fat %'],
      ['fatMassKg',pf(v.fatMassKg),'Fat mass'],['leanMassKg',pf(v.leanMassKg),'Lean mass'],
      ['muscleMassKg',pf(v.muscleMassKg),'Muscle mass'],['bodyWaterPct',pf(v.bodyWaterPct),'Body water %'],
    ]
    for (const [field,val,label] of checks) { if (val !== null) { const r = RANGES[field]; if (r && (val < r[0] || val > r[1])) w.push(`${label} ${val} is outside the expected range (${r[0]}–${r[1]}).`) } }
    return w
  }
  function onSubmit(v: F) { const w = getWarnings(v); if (w.length) { setRangeWarnings(w); setPendingSubmit(v); return } doSave(v) }
  async function doSave(v: F) {
    try {
      const data = { date:v.date, time:v.time||null, bodyWeightKg:pf(v.bodyWeightKg), bodyFatPct:pf(v.bodyFatPct), fatMassKg:pf(v.fatMassKg), leanMassKg:pf(v.leanMassKg), muscleMassKg:pf(v.muscleMassKg), boneMassKg:pf(v.boneMassKg), bodyWaterPct:pf(v.bodyWaterPct), visceralFatRating:pi(v.visceralFatRating), metabolicAge:pi(v.metabolicAge), isStandardReading:v.isStandardReading !== 'false', notes:v.notes??'' }
      if (existing) await updateScaleReading(existing.id, data); else await saveScaleReading(data)
      try { localStorage.removeItem(DRAFT_KEY) } catch {}
      router.push('/scale')
    } catch { setError('Failed to save. Your data has not been lost — please try again.') }
  }
  const Fld = ({ id, label, name, placeholder }: { id:string; label:string; name:string; placeholder?:string }) => (
    <div><label className="label" htmlFor={id}>{label}</label><input id={id} className="input" placeholder={placeholder} {...register(name)} /></div>
  )
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">{error}</div>}
      {rangeWarnings.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 space-y-2">
          <p className="font-semibold text-sm">Some values are outside the expected range:</p>
          <ul className="list-disc list-inside text-sm space-y-1">{rangeWarnings.map((w,i)=><li key={i}>{w}</li>)}</ul>
          <div className="flex gap-3 mt-3">
            <button type="button" className="btn-primary text-sm" onClick={()=>{setRangeWarnings([]);if(pendingSubmit)doSave(pendingSubmit)}}>Save anyway</button>
            <button type="button" className="btn-secondary text-sm" onClick={()=>{setRangeWarnings([]);setPendingSubmit(null)}}>Go back and fix</button>
          </div>
        </div>
      )}
      <div className="card space-y-4">
        <h2 className="font-semibold">Date &amp; Time</h2>
        <div className="grid grid-cols-2 gap-3"><Fld id="sr-d" label="Date" name="date" /><Fld id="sr-t" label="Time (optional, HH:MM)" name="time" placeholder="e.g. 07:30" /></div>
        <div className="flex items-center gap-3"><input type="checkbox" id="sr-std" className="w-4 h-4 accent-green-600" {...register('isStandardReading')} defaultChecked={existing !== undefined ? existing.isStandardReading : true} /><label htmlFor="sr-std" className="text-sm">Standard reading — fasted, before exercise (used in trend calculations)</label></div>
      </div>
      <div className="card space-y-4">
        <h2 className="font-semibold">Scale Values</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <Fld id="sr-bw" label="Body weight (kg)" name="bodyWeightKg" placeholder="e.g. 82.5" />
          <Fld id="sr-bf" label="Body fat (%)" name="bodyFatPct" placeholder="e.g. 18.5" />
          <Fld id="sr-fm" label="Fat mass (kg)" name="fatMassKg" />
          <Fld id="sr-lm" label="Lean mass (kg)" name="leanMassKg" />
          <Fld id="sr-mm" label="Muscle mass (kg)" name="muscleMassKg" placeholder="optional" />
          <Fld id="sr-bm" label="Bone mass (kg)" name="boneMassKg" placeholder="optional" />
          <Fld id="sr-bw2" label="Body water (%)" name="bodyWaterPct" placeholder="optional" />
          <Fld id="sr-vf" label="Visceral fat rating" name="visceralFatRating" placeholder="optional" />
          <Fld id="sr-ma" label="Metabolic age" name="metabolicAge" placeholder="optional" />
        </div>
      </div>
      <div className="card"><label className="label" htmlFor="sr-no">Notes (max 200 chars)</label><textarea id="sr-no" className="input resize-none" rows={2} maxLength={200} {...register('notes')} /></div>
      <div className="flex gap-3">
        <button type="submit" className="btn-primary">{existing ? 'Save changes' : 'Save scale reading'}</button>
        <button type="button" className="btn-secondary" onClick={()=>router.back()}>Cancel</button>
      </div>
    </form>
  )
}
