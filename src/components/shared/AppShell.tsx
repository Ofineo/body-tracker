'use client'
import { useState, useEffect } from 'react'
import { getProfile, saveProfile } from '@/lib/db/profile'
import { useForm } from 'react-hook-form'
import { format } from 'date-fns'
interface F { heightCm: number; age: number; startDate: string }
export default function AppShell({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  const [setup, setSetup] = useState(false)
  const [storageNote, setStorageNote] = useState<string | null>(null)
  const { register, handleSubmit } = useForm<F>({ defaultValues: { heightCm: 180, age: 47, startDate: format(new Date(), 'yyyy-MM-dd') } })
  useEffect(() => {
    getProfile().then(p => { if (!p) setSetup(true); setReady(true) })
    if (navigator.storage?.persist) {
      navigator.storage.persist().then(granted => {
        if (!granted) setStorageNote('Persistent storage was not granted. Browser may clear data if storage runs low.')
      })
    }
  }, [])
  if (!ready) return null
  return (
    <>
      {storageNote && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex gap-2 items-center justify-center">
          <span className="text-xs text-amber-800 flex-1 text-center">{storageNote}</span>
          <button className="text-amber-600 text-xs" onClick={() => setStorageNote(null)}>✕</button>
        </div>
      )}
      {setup && (
        <div className="fixed inset-0 z-50 bg-green-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-8 space-y-6">
            <div className="text-center"><span className="text-5xl">💪</span><h1 className="text-2xl font-bold mt-3">Welcome</h1><p className="text-gray-500 text-sm mt-1">Set your profile once — you can change it any time in Settings.</p></div>
            <form onSubmit={handleSubmit(async d => { await saveProfile(d); setSetup(false) })} className="space-y-4">
              <div><label className="label" htmlFor="fh">Height (cm)</label><input id="fh" className="input" type="number" {...register('heightCm', { valueAsNumber: true })} /></div>
              <div><label className="label" htmlFor="fa">Age (years)</label><input id="fa" className="input" type="number" {...register('age', { valueAsNumber: true })} /></div>
              <div><label className="label" htmlFor="fs">Start date</label><input id="fs" className="input" type="date" {...register('startDate')} /></div>
              <button type="submit" className="btn-primary w-full">Get started</button>
            </form>
          </div>
        </div>
      )}
      {children}
    </>
  )
}
