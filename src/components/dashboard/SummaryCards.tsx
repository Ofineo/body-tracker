'use client'
import type { CheckIn, Profile, ScaleReading } from '@/types'
import { sevenDayAvgWeight } from '@/lib/calc/trends'
import { sevenDayAvgScaleBF } from '@/lib/calc/scaleBF'
import { format } from 'date-fns'
import Link from 'next/link'
function Card({label,value,sub}:{label:string;value:string;sub?:string}){return(<div className="card flex flex-col gap-1"><span className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</span><span className="text-2xl font-bold">{value}</span>{sub&&<span className="text-xs text-gray-400">{sub}</span>}</div>)}
export default function SummaryCards({checkIns,scaleReadings,profile}:{checkIns:CheckIn[];scaleReadings:ScaleReading[];profile:Profile}){
  const today=format(new Date(),'yyyy-MM-dd'),latest=[...checkIns].sort((a,b)=>b.date.localeCompare(a.date))[0],avg=sevenDayAvgWeight(checkIns,today)
  const method=profile.primaryBodyFatMethod??'skinfold'
  const scaleBF=sevenDayAvgScaleBF(scaleReadings,today)
  const latestScaleBF=scaleReadings.filter(r=>r.isStandardReading&&r.bodyFatPct!==null).sort((a,b)=>b.date.localeCompare(a.date))[0]?.bodyFatPct??null
  const bfValue=method==='scale'?(scaleBF??latestScaleBF):latest?.bodyFatPct??null
  const bfSub=method==='scale'?(scaleBF?'Scale 7-day avg':'Scale last reading'):'Skinfold ±3.5%'
  if(!latest)return(<div className="card text-center text-gray-500 py-8">No check-ins yet. <Link href="/check-in" className="text-green-600 font-semibold">Log your first →</Link></div>)
  return(<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
    <Card label="Weight (7d avg)" value={avg?`${avg} kg`:`${latest.bodyWeightKg??'—'} kg`} sub={avg?'7-day average':'Last recorded'}/>
    <Card label="Waist" value={latest.waistCm?`${latest.waistCm} cm`:'—'} sub={`as of ${latest.date}`}/>
    <Card label="Body Fat" value={bfValue!==null?`${bfValue}%`:'—'} sub={bfValue!==null?bfSub:'Need measurements'}/>
    <Card label="Lean Mass" value={latest.leanMassKg?`${latest.leanMassKg} kg`:'—'}/>
    <Card label="Waist/Height" value={latest.waistToHeightRatio?latest.waistToHeightRatio.toFixed(3):'—'}/>
  </div>)
}
