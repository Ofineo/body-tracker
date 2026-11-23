'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { saveProfile } from '@/lib/db/profile'
import { format } from 'date-fns'

const schema = z.object({
  heightCm: z.coerce.number().min(100).max(250),
  age: z.coerce.number().min(10).max(120),
  startDate: z.string().min(1),
})
type FormValues = z.infer<typeof schema>

interface Props { onDone: () => void }

export default function FirstRunSetup({ onDone }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { heightCm: 180, age: 47, startDate: format(new Date(), 'yyyy-MM-dd') },
  })

  async function onSubmit(data: FormValues) {
    await saveProfile(data)
    onDone()
  }

  return (
    <div className="fixed inset-0 z-50 bg-brand-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-8 space-y-6">
        <div className="text-center">
          <span className="text-5xl">💪</span>
          <h1 className="text-2xl font-bold mt-3">Welcome</h1>
          <p className="text-gray-500 text-sm mt-1">Set your profile once — you can change it any time in Settings.</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label" htmlFor="fr-height">Height (cm)</label>
            <input id="fr-height" className="input" type="number" {...register('heightCm')} />
            {errors.heightCm && <p className="field-error">{errors.heightCm.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="fr-age">Age (years)</label>
            <input id="fr-age" className="input" type="number" {...register('age')} />
            {errors.age && <p className="field-error">{errors.age.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="fr-start">Start date</label>
            <input id="fr-start" className="input" type="date" {...register('startDate')} />
          </div>
          <button type="submit" className="btn-primary w-full">Get started</button>
        </form>
      </div>
    </div>
  )
}
