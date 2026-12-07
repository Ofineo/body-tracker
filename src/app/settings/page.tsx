'use client'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useProfile } from '@/hooks/useProfile'
import { saveProfile } from '@/lib/db/profile'
type F = { h: string; a: string; sd: string; tbf: string; tw: string; rec: boolean; hh: string; mm: string; primaryBodyFatMethod: 'skinfold' | 'scale' }
export default function SettingsPage() {
  const profile = useProfile(), [saved, setSaved] = useState(false)
  const { register, handleSubmit, reset } = useForm<F>()
  useEffect(() => { reset({ h: profile.heightCm.toString(), a: profile.age.toString(), sd: profile.startDate, tbf: profile.targetBodyFatPct.toString(), tw: profile.targetWaistCm?.toString() ?? '', rec: profile.recoveryTrackingEnabled, hh: profile.reminderTimeHH?.toString() ?? '', mm: profile.reminderTimeMM?.toString() ?? '', primaryBodyFatMethod: profile.primaryBodyFatMethod ?? 'skinfold' }) }, [profile, reset])
  async function onSubmit(v: F) {
    await saveProfile({ heightCm: parseFloat(v.h), age: parseFloat(v.a), startDate: v.sd, targetBodyFatPct: parseFloat(v.tbf), targetWaistCm: v.tw ? parseFloat(v.tw) : null, recoveryTrackingEnabled: v.rec, reminderTimeHH: v.hh ? parseInt(v.hh) : null, reminderTimeMM: v.mm ? parseInt(v.mm) : null, primaryBodyFatMethod: v.primaryBodyFatMethod })
    setSaved(true); setTimeout(() => setSaved(false), 2000)
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card space-y-4"><h2 className="font-semibold">Profile</h2><div className="grid grid-cols-2 gap-4">
          <div><label className="label" htmlFor="sh">Height (cm)</label><input id="sh" className="input" type="number" {...register('h')} /></div>
          <div><label className="label" htmlFor="sa">Age (years)</label><input id="sa" className="input" type="number" {...register('a')} /></div>
          <div><label className="label" htmlFor="ssd">Start date</label><input id="ssd" className="input" type="date" {...register('sd')} /></div>
        </div></div>
        <div className="card space-y-4"><h2 className="font-semibold">Goals</h2><div className="grid grid-cols-2 gap-4">
          <div><label className="label" htmlFor="stbf">Target body fat (%)</label><input id="stbf" className="input" type="number" step="0.1" {...register('tbf')} /></div>
          <div><label className="label" htmlFor="stw">Target waist (cm)</label><input id="stw" className="input" type="number" step="0.5" {...register('tw')} /></div>
        </div></div>
        <div className="card space-y-4">
          <h2 className="font-semibold">Primary body fat method</h2>
          <p className="text-xs text-gray-500">Used in the dashboard summary card and progress status calculations.</p>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer"><input type="radio" value="skinfold" className="accent-green-600" {...register('primaryBodyFatMethod')} /><span className="text-sm">Skinfold (Jackson-Pollock)</span></label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="radio" value="scale" className="accent-green-600" {...register('primaryBodyFatMethod')} /><span className="text-sm">Smart scale (BIA)</span></label>
          </div>
        </div>
        <div className="card space-y-4"><h2 className="font-semibold">Recovery tracking</h2><label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" className="w-4 h-4 accent-green-600" {...register('rec')} /><span className="text-sm">Include sleep and RHR in daily due-today list</span></label></div>
        <div className="card space-y-4"><h2 className="font-semibold">Daily reminder</h2><div className="grid grid-cols-2 gap-4">
          <div><label className="label" htmlFor="shh">Hour (0–23)</label><input id="shh" className="input" type="number" min={0} max={23} {...register('hh')} /></div>
          <div><label className="label" htmlFor="smm">Minute (0–59)</label><input id="smm" className="input" type="number" min={0} max={59} {...register('mm')} /></div>
        </div><p className="text-xs text-gray-400">Browser notifications must be allowed. Leave blank to disable.</p></div>
        <div className="flex items-center gap-4"><button type="submit" className="btn-primary">Save settings</button>{saved && <span className="text-sm text-green-600 font-medium">✓ Saved</span>}</div>
      </form>
    </div>
  )
}
