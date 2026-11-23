'use client'
import type{CheckIn}from '@/types'
import{sevenDayAvgSleep,sevenDayAvgRHR,isSleepLow,isRHRElevated}from '@/lib/calc/recovery'
import{format}from 'date-fns'
export default function RecoveryCard({checkIns}:{checkIns:CheckIn[]}){
  const today=format(new Date(),'yyyy-MM-dd')
  if(!checkIns.some(c=>c.sleepHours!==null||c.rhr!==null))return null
  const sl=sevenDayAvgSleep(checkIns,today),rh=sevenDayAvgRHR(checkIns,today)
  return(<div className="card"><h2 className="font-semibold text-sm text-gray-500 uppercase tracking-wide mb-3">Recovery (7-day avg)</h2><div className="flex gap-6 flex-wrap"><div><span className="text-xs text-gray-500">Sleep</span><p className="text-xl font-bold">{sl?`${sl} h`:'Not enough data'}</p>{isSleepLow(checkIns,today)&&<p className="text-xs text-amber-600 font-medium mt-1">⚠ Sleep below 7 h</p>}</div><div><span className="text-xs text-gray-500">Resting HR</span><p className="text-xl font-bold">{rh?`${rh} bpm`:'Not enough data'}</p>{isRHRElevated(checkIns,today)&&<p className="text-xs text-amber-600 font-medium mt-1">⚠ Resting heart rate elevated</p>}</div></div></div>)
}
