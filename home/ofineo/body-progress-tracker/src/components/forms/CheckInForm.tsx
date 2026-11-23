'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { saveCheckIn, updateCheckIn } from '@/lib/db/checkins'
import { useProfile } from '@/hooks/useProfile'
import { useCheckIns } from '@/hooks/useCheckIns'
import type { CheckIn } from '@/types'

type F = Record<string, string>

function n(v: string) { return v.replace(',', '.') }
function pf(v: string | undefined) { return v && v.trim() ? parseFloat(n(v)) : null }
function pi(v: string | undefined) { return v && v.trim() ? parseInt(v) : null }

export default function CheckInForm({ existing }: { existing?: CheckIn }) {
  const router = useRouter()
  const profile = useProfile()
  const checkIns = useCheckIns()
  const [error, setError] = useState<string | null>(null)
  const last = [...checkIns].sort((a, b) => b.date.localeCompare(a.date))[0]
  const def = (f: keyof CheckIn) => (existing ? existing[f] : last?.[f]) ?? ''

  const { register, handleSubmit } = useForm<F>({
    defaultValues: {
      date: existing?.date ?? format(new Date(), 'yyyy-MM-dd'),
      bodyWeightKg: existing?.bodyWeightKg?.toString() ?? '',
      waistCm: def('waistCm')?.toString(), chestCm: def('chestCm')?.toString(),
      hipsCm: def('hipsCm')?.toString(), thighLeftCm: def('thighLeftCm')?.toString(),
      thighRightCm: def('thighRightCm')?.toString(), calfLeftCm: def('calfLeftCm')?.toString(),
      calfRightCm: def('calfRightCm')?.toString(),
      upperArmRelaxedLeftCm: def('upperArmRelaxedLeftCm')?.toString(),
      upperArmRelaxedRightCm: def('upperArmRelaxedRightCm')?.toString(),
      upperArmFlexedLeftCm: def('upperArmFlexedLeftCm')?.toString(),
      upperArmFlexedRightCm: def('upperArmFlexedRightCm')?.toString(),
      neckCm: def('neckCm')?.toString(),
      sc0: existing?.skinfoldChest[0]?.toString() ?? '', sc1: existing?.skinfoldChest[1]?.toString() ?? '', sc2: existing?.skinfoldChest[2]?.toString() ?? '',
      sa0: existing?.skinfoldAbdomen[0]?.toString() ?? '', sa1: existing?.skinfoldAbdomen[1]?.toString() ?? '', sa2: existing?.skinfoldAbdomen[2]?.toString() ?? '',
      st0: existing?.skinfoldThigh[0]?.toString() ?? '', st1: existing?.skinfoldThigh[1]?.toString() ?? '', st2: existing?.skinfoldThigh[2]?.toString() ?? '',
      sleepHours: '', sleepScore: '', rhr: '', notes: existing?.notes ?? '',
    },
  })

  async function onSubmit(v: F) {
    try {
      const base = {
        date: v.date,
        bodyWeightKg: pf(v.bodyWeightKg),
        waistCm: pf(v.waistCm), chestCm: pf(v.chestCm), hipsCm: pf(v.hipsCm),
        thighLeftCm: pf(v.thighLeftCm), thighRightCm: pf(v.thighRightCm),
        calfLeftCm: pf(v.calfLeftCm), calfRightCm: pf(v.calfRightCm),
        upperArmRelaxedLeftCm: pf(v.upperArmRelaxedLeftCm), upperArmRelaxedRightCm: pf(v.upperArmRelaxedRightCm),
        upperArmFlexedLeftCm: pf(v.upperArmFlexedLeftCm), upperArmFlexedRightCm: pf(v.upperArmFlexedRightCm),
        neckCm: pf(v.neckCm),
        skinfoldChest: [pf(v.sc0), pf(v.sc1), pf(v.sc2)] as [number|null,number|null,number|null],
        skinfoldAbdomen: [pf(v.sa0), pf(v.sa1), pf(v.sa2)] as [number|null,number|null,number|null],
        skinfoldThigh: [pf(v.st0), pf(v.st1), pf(v.st2)] as [number|null,number|null,number|null],
        ageAtCheckIn: profile.age, heightCmAtCheckIn: profile.heightCm,
        sleepHours: pf(v.sleepHours), sleepScore: pi(v.sleepScore), rhr: pi(v.rhr),
        sleepSource: 'manual' as const, sleepScoreSource: 'manual' as const, rhrSource: 'manual' as const,
        notes: v.notes ?? '',
      }
      if (existing) await updateCheckIn(existing.id, base)
      else await saveCheckIn(base)
      router.push('/')
    } catch { setError('Failed to save. Your data has not been lost — please try again.') }
  }

  function Field({ id, label, name }: { id: string; label: string; name: string }) {
    return (
      <div>
        <label className="label" htmlFor={id}>{label}</label>
        <input id={id} className="input" {...register(name)} />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">{error}</div>}

      <div className="card space-y-4">
        <h2 className="font-semibold">Date & Weight</h2>
        <div className="grid grid-cols-2 gap-3">
          <Field id="ci-date" label="Date" name="date" />
          <Field id="ci-weight" label="Body weight (kg)" name="bodyWeightKg" />
        </div>
      </div>

      <div className="card space-y-4">
        <h2 className="font-semibold">Circumferences (cm)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <Field id="ci-neck" label="Neck" name="neckCm" />
          <Field id="ci-chest" label="Chest" name="chestCm" />
          <Field id="ci-waist" label="Waist" name="waistCm" />
          <Field id="ci-hips" label="Hips" name="hipsCm" />
          <Field id="ci-thL" label="Thigh (L)" name="thighLeftCm" />
          <Field id="ci-thR" label="Thigh (R)" name="thighRightCm" />
          <Field id="ci-caL" label="Calf (L)" name="calfLeftCm" />
          <Field id="ci-caR" label="Calf (R)" name="calfRightCm" />
          <Field id="ci-arL" label="Upper arm relaxed (L)" name="upperArmRelaxedLeftCm" />
          <Field id="ci-arR" label="Upper arm relaxed (R)" name="upperArmRelaxedRightCm" />
          <Field id="ci-afL" label="Upper arm flexed (L)" name="upperArmFlexedLeftCm" />
          <Field id="ci-afR" label="Upper arm flexed (R)" name="upperArmFlexedRightCm" />
        </div>
      </div>

      <div className="card space-y-4">
        <h2 className="font-semibold">Skinfolds (mm) — up to 3 readings, median used</h2>
        {[{ label: 'Chest', keys: ['sc0','sc1','sc2'] }, { label: 'Abdomen', keys: ['sa0','sa1','sa2'] }, { label: 'Thigh', keys: ['st0','st1','st2'] }].map(site => (
          <div key={site.label}>
            <p className="label">{site.label}</p>
            <div className="flex gap-2">
              {site.keys.map((k, i) => <input key={k} className="input" placeholder={`Reading ${i+1}`} {...register(k)} />)}
            </div>
          </div>
        ))}
      </div>

      <div className="card space-y-4">
        <h2 className="font-semibold">Recovery</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <Field id="ci-sleep" label="Sleep (h)" name="sleepHours" />
          <Field id="ci-sscore" label="Sleep score (0–100)" name="sleepScore" />
          <Field id="ci-rhr" label="Resting HR (bpm)" name="rhr" />
        </div>
      </div>

      <div className="card">
        <label className="label" htmlFor="ci-notes">Notes (max 500 chars)</label>
        <textarea id="ci-notes" className="input resize-none" rows={3} maxLength={500} {...register('notes')} />
      </div>

      <div className="flex gap-3">
        <button type="submit" className="btn-primary">{existing ? 'Save changes' : 'Save check-in'}</button>
        <button type="button" className="btn-secondary" onClick={() => router.back()}>Cancel</button>
      </div>
    </form>
  )
}
