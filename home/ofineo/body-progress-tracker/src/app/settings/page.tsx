'use client'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useProfile } from '@/hooks/useProfile'
import { saveProfile } from '@/lib/db/profile'
import { requestNotificationPermission, scheduleReminder } from '@/lib/reminders/notifications'

type F = { heightCm: string; age: string; startDate: string; targetBodyFatPct: string; targetWaistCm: string; recoveryTrackingEnabled: boolean; reminderTimeHH: string; reminderTimeMM: string }

export default function SettingsPage() {
  const profile = useProfile()
  const [saved, setSaved] = useState(false)
  const [notifStatus, setNotifStatus] = useState<NotificationPermission | 'unsupported'>('default')
  const { register, handleSubmit, reset } = useForm<F>()

  useEffect(() => {
    if (typeof window === 'undefined') return
    setNotifStatus('Notification' in window ? Notification.permission : 'unsupported')
  }, [])

  useEffect(() => {
    reset({
      heightCm: profile.heightCm.toString(), age: profile.age.toString(),
      startDate: profile.startDate, targetBodyFatPct: profile.targetBodyFatPct.toString(),
      targetWaistCm: profile.targetWaistCm?.toString() ?? '',
      recoveryTrackingEnabled: profile.recoveryTrackingEnabled,
      reminderTimeHH: profile.reminderTimeHH?.toString() ?? '',
      reminderTimeMM: profile.reminderTimeMM?.toString() ?? '',
    })
  }, [profile, reset])

  async function onSubmit(v: F) {
    const updated = {
      heightCm: parseFloat(v.heightCm), age: parseFloat(v.age), startDate: v.startDate,
      targetBodyFatPct: parseFloat(v.targetBodyFatPct),
      targetWaistCm: v.targetWaistCm ? parseFloat(v.targetWaistCm) : null,
      recoveryTrackingEnabled: v.recoveryTrackingEnabled,
      reminderTimeHH: v.reminderTimeHH ? parseInt(v.reminderTimeHH) : null,
      reminderTimeMM: v.reminderTimeMM ? parseInt(v.reminderTimeMM) : null,
    }
    // Request notification permission when a reminder time is set
    if (updated.reminderTimeHH !== null) {
      const perm = await requestNotificationPermission()
      setNotifStatus(perm)
    }
    await saveProfile(updated)
    // Reschedule reminder with updated profile
    scheduleReminder({ ...profile, ...updated })
    setSaved(true); setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card space-y-4">
          <h2 className="font-semibold">Profile</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label" htmlFor="s-h">Height (cm)</label><input id="s-h" className="input" type="number" {...register('heightCm')} /></div>
            <div><label className="label" htmlFor="s-a">Age (years)</label><input id="s-a" className="input" type="number" {...register('age')} /></div>
            <div><label className="label" htmlFor="s-sd">Start date</label><input id="s-sd" className="input" type="date" {...register('startDate')} /></div>
          </div>
        </div>
        <div className="card space-y-4">
          <h2 className="font-semibold">Goals</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label" htmlFor="s-tbf">Target body fat (%)</label><input id="s-tbf" className="input" type="number" step="0.1" {...register('targetBodyFatPct')} /></div>
            <div><label className="label" htmlFor="s-tw">Target waist (cm)</label><input id="s-tw" className="input" type="number" step="0.5" {...register('targetWaistCm')} /></div>
          </div>
        </div>
        <div className="card space-y-4">
          <h2 className="font-semibold">Recovery tracking</h2>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-green-600" {...register('recoveryTrackingEnabled')} />
            <span className="text-sm">Include sleep and RHR in daily due-today list</span>
          </label>
        </div>
        <div className="card space-y-4">
          <h2 className="font-semibold">Daily reminder</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label" htmlFor="s-hh">Hour (0–23)</label><input id="s-hh" className="input" type="number" min={0} max={23} {...register('reminderTimeHH')} /></div>
            <div><label className="label" htmlFor="s-mm">Minute (0–59)</label><input id="s-mm" className="input" type="number" min={0} max={59} {...register('reminderTimeMM')} /></div>
          </div>
          <div className="text-xs text-gray-400 space-y-1">
            <p>Browser notifications must be allowed. Leave blank to disable.</p>
            {notifStatus === 'unsupported' && <p className="text-amber-500">⚠ Notifications are not supported in this browser.</p>}
            {notifStatus === 'denied' && <p className="text-red-500">✗ Notifications blocked — allow them in browser settings then save again.</p>}
            {notifStatus === 'granted' && <p className="text-green-600">✓ Notifications allowed.</p>}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button type="submit" className="btn-primary">Save settings</button>
          {saved && <span className="text-sm text-green-600 font-medium">✓ Saved</span>}
        </div>
      </form>
    </div>
  )
}
