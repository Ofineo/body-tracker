'use client'
import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import Link from 'next/link'
import { saveCheckIn, updateCheckIn } from '@/lib/db/checkins'
import { useProfile } from '@/hooks/useProfile'
import { useCheckIns } from '@/hooks/useCheckIns'
import type { CheckIn } from '@/types'
type F = Record<string, string>
const pf = (v: string | undefined) => v && v.trim() ? parseFloat(v.replace(',', '.')) : null
const pi = (v: string | undefined) => v && v.trim() ? parseInt(v) : null
const DRAFT_KEY = 'draft:checkin'
function warnRange(label: string, val: number | null, min: number, max: number): string | null {
  if (val === null) return null
  if (val < min || val > max) return `${label} ${val} is outside the expected range (${min}–${max}). Check before saving.`
  return null
}
export default function CheckInForm({ existing }: { existing?: CheckIn }) {
  const router = useRouter()
  const profile = useProfile()
  const checkIns = useCheckIns()
  const [error, setError] = useState<string | null>(null)
  const [warnings, setWarnings] = useState<string[]>([])
  // For new entries, pre-fill circumferences from last check-in but NOT recovery fields (E1)
  const last = [...checkIns].sort((a, b) => b.date.localeCompare(a.date))[0]
  const def = (f: keyof CheckIn) => String((existing ? existing[f] : last?.[f]) ?? '')
  const { register, handleSubmit, watch, reset } = useForm<F>({
    defaultValues: {
      date: existing?.date ?? format(new Date(), 'yyyy-MM-dd'),
      bodyWeightKg: existing?.bodyWeightKg?.toString() ?? '',
      waistCm: def('waistCm'), chestCm: def('chestCm'), hipsCm: def('hipsCm'),
      thighLeftCm: def('thighLeftCm'), thighRightCm: def('thighRightCm'),
      calfLeftCm: def('calfLeftCm'), calfRightCm: def('calfRightCm'),
      upperArmRelaxedLeftCm: def('upperArmRelaxedLeftCm'), upperArmRelaxedRightCm: def('upperArmRelaxedRightCm'),
      upperArmFlexedLeftCm: def('upperArmFlexedLeftCm'), upperArmFlexedRightCm: def('upperArmFlexedRightCm'),
      neckCm: def('neckCm'),
      sc0: existing?.skinfoldChest[0]?.toString() ?? '', sc1: existing?.skinfoldChest[1]?.toString() ?? '', sc2: existing?.skinfoldChest[2]?.toString() ?? '',
      sa0: existing?.skinfoldAbdomen[0]?.toString() ?? '', sa1: existing?.skinfoldAbdomen[1]?.toString() ?? '', sa2: existing?.skinfoldAbdomen[2]?.toString() ?? '',
      st0: existing?.skinfoldThigh[0]?.toString() ?? '', st1: existing?.skinfoldThigh[1]?.toString() ?? '', st2: existing?.skinfoldThigh[2]?.toString() ?? '',
      // E1: recovery fields always blank for new entries
      sleepHours: existing?.sleepHours?.toString() ?? '',
      sleepScore: existing?.sleepScore?.toString() ?? '',
      rhr: existing?.rhr?.toString() ?? '',
      notes: existing?.notes ?? '',
    },
  })
  // E3: restore draft on mount (new entries only)
  useEffect(() => {
    if (!existing) {
      const saved = localStorage.getItem(DRAFT_KEY)
      if (saved) { try { reset(JSON.parse(saved)) } catch {} }
    }
  }, [existing, reset])
  // E3: save draft on every change
  const values = watch()
  useEffect(() => {
    if (!existing) localStorage.setItem(DRAFT_KEY, JSON.stringify(values))
  }, [existing, values])
  async function onSubmit(v: F) {
    // E2: range warnings
    const w: string[] = []
    const bw = pf(v.bodyWeightKg); const wa = pf(v.waistCm)
    const sl = pf(v.sleepHours); const rh = pi(v.rhr)
    const skinfolds = [pf(v.sc0),pf(v.sc1),pf(v.sc2),pf(v.sa0),pf(v.sa1),pf(v.sa2),pf(v.st0),pf(v.st1),pf(v.st2)].filter(x=>x!==null) as number[]
    const bwW = warnRange('Body weight', bw, 40, 200)
    const waW = warnRange('Waist', wa, 50, 180)
    const slW = warnRange('Sleep hours', sl, 2, 14)
    const rhW = warnRange('RHR', rh, 30, 120)
    for (const sf of skinfolds) { const r = warnRange('Skinfold', sf, 2, 100); if (r) w.push(r) }
    if (bwW) w.push(bwW); if (waW) w.push(waW); if (slW) w.push(slW); if (rhW) w.push(rhW)
    if (w.length > 0 && warnings.length === 0) { setWarnings(w); return }
    setWarnings([])
    try {
      const base = {
        date: v.date, bodyWeightKg: bw,
        waistCm: wa, chestCm: pf(v.chestCm), hipsCm: pf(v.hipsCm),
        thighLeftCm: pf(v.thighLeftCm), thighRightCm: pf(v.thighRightCm),
        calfLeftCm: pf(v.calfLeftCm), calfRightCm: pf(v.calfRightCm),
        upperArmRelaxedLeftCm: pf(v.upperArmRelaxedLeftCm), upperArmRelaxedRightCm: pf(v.upperArmRelaxedRightCm),
        upperArmFlexedLeftCm: pf(v.upperArmFlexedLeftCm), upperArmFlexedRightCm: pf(v.upperArmFlexedRightCm),
        neckCm: pf(v.neckCm),
        skinfoldChest: [pf(v.sc0), pf(v.sc1), pf(v.sc2)] as [number | null, number | null, number | null],
        skinfoldAbdomen: [pf(v.sa0), pf(v.sa1), pf(v.sa2)] as [number | null, number | null, number | null],
        skinfoldThigh: [pf(v.st0), pf(v.st1), pf(v.st2)] as [number | null, number | null, number | null],
        ageAtCheckIn: profile.age, heightCmAtCheckIn: profile.heightCm,
        sleepHours: sl, sleepScore: pi(v.sleepScore), rhr: rh,
        sleepSource: 'manual' as const, sleepScoreSource: 'manual' as const, rhrSource: 'manual' as const,
        notes: v.notes ?? '',
      }
      if (existing) await updateCheckIn(existing.id, base)
      else await saveCheckIn(base)
      localStorage.removeItem(DRAFT_KEY)
      router.push('/')
    } catch { setError('Failed to save. Your data has not been lost — please try again.') }
  }
  const Fld = ({ id, label, name }: { id: string; label: string; name: string }) => (
    <div><label className="label" htmlFor={id}>{label}</label><input id={id} className="input" {...register(name)} /></div>
  )
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">{error}</div>}
      {warnings.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-3 text-sm space-y-1">
          <p className="font-semibold">Please check these values before saving:</p>
          {warnings.map((w,i) => <p key={i}>⚠ {w}</p>)}
          <div className="flex gap-3 mt-2">
            <button type="submit" className="btn-primary text-sm">Save anyway</button>
            <button type="button" className="btn-secondary text-sm" onClick={() => setWarnings([])}>Go back and fix</button>
          </div>
        </div>
      )}
      <div className="card space-y-4">
        <h2 className="font-semibold">Date & Weight</h2>
        <div className="grid grid-cols-2 gap-3"><Fld id="ci-d" label="Date" name="date" /><Fld id="ci-w" label="Body weight (kg)" name="bodyWeightKg" /></div>
      </div>
      <div className="card space-y-4">
        <h2 className="font-semibold">Circumferences (cm)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <Fld id="ci-nk" label="Neck" name="neckCm" /><Fld id="ci-ch" label="Chest" name="chestCm" />
          <Fld id="ci-wa" label="Waist" name="waistCm" /><Fld id="ci-hi" label="Hips" name="hipsCm" />
          <Fld id="ci-tl" label="Thigh (L)" name="thighLeftCm" /><Fld id="ci-tr" label="Thigh (R)" name="thighRightCm" />
          <Fld id="ci-cl" label="Calf (L)" name="calfLeftCm" /><Fld id="ci-cr" label="Calf (R)" name="calfRightCm" />
          <Fld id="ci-arl" label="Arm relaxed (L)" name="upperArmRelaxedLeftCm" /><Fld id="ci-arr" label="Arm relaxed (R)" name="upperArmRelaxedRightCm" />
          <Fld id="ci-afl" label="Arm flexed (L)" name="upperArmFlexedLeftCm" /><Fld id="ci-afr" label="Arm flexed (R)" name="upperArmFlexedRightCm" />
        </div>
      </div>
      <div className="card space-y-4">
        <h2 className="font-semibold">Skinfolds (mm) — up to 3 readings, median used</h2>
        {[{ label: 'Chest', keys: ['sc0', 'sc1', 'sc2'] }, { label: 'Abdomen', keys: ['sa0', 'sa1', 'sa2'] }, { label: 'Thigh', keys: ['st0', 'st1', 'st2'] }].map(s => (
          <div key={s.label}><p className="label">{s.label}</p><div className="flex gap-2">{s.keys.map((k, i) => <input key={k} className="input" placeholder={`Reading ${i + 1}`} {...register(k)} />)}</div></div>
        ))}
      </div>
      <div className="card space-y-4">
        <h2 className="font-semibold">Recovery</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <Fld id="ci-sl" label="Sleep (h)" name="sleepHours" /><Fld id="ci-ss" label="Sleep score (0–100)" name="sleepScore" /><Fld id="ci-rh" label="Resting HR (bpm)" name="rhr" />
        </div>
      </div>
      <div className="card">
        <label className="label" htmlFor="ci-no">Notes (max 500 chars)</label>
        <textarea id="ci-no" className="input resize-none" rows={3} maxLength={500} {...register('notes')} />
      </div>
      <div className="card bg-gray-50">
        <p className="text-sm text-gray-500">Want to log a smart scale reading? <Link href="/scale/new" className="text-green-600 font-medium hover:underline">Log scale reading →</Link></p>
      </div>
      <div className="flex gap-3">
        <button type="submit" className="btn-primary">{existing ? 'Save changes' : 'Save check-in'}</button>
        <button type="button" className="btn-secondary" onClick={() => router.back()}>Cancel</button>
      </div>
    </form>
  )
}
