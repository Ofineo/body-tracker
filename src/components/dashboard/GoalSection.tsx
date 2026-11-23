'use client'
import type{CheckIn,Profile}from '@/types'
import{weeklyRate,nearestAtOrBefore}from '@/lib/calc/trends'
import{format,addWeeks}from 'date-fns'
export default function GoalSection({checkIns,profile}:{checkIns:CheckIn[];profile:Profile}){
  const today=format(new Date(),'yyyy-MM-dd'),latest=nearestAtOrBefore(checkIns,today),first=checkIns[0]
  const tbf=profile.targetBodyFatPct,cbf=latest?.bodyFatPct??null,fbf=first?.bodyFatPct??null
  const rate=weeklyRate(checkIns,today,8,'bodyFatPct')
  const est=cbf!==null&&rate!==null&&rate<0&&cbf>tbf?format(addWeeks(new Date(),(cbf-tbf)/Math.abs(rate)),'MMM d, yyyy'):null
  const prog=fbf!==null&&cbf!==null&&fbf>tbf?Math.min(100,Math.max(0,Math.round((fbf-cbf)/(fbf-tbf)*100))):null
  return(<div className="card"><h2 className="font-semibold text-sm text-gray-500 uppercase tracking-wide mb-3">Goal</h2><div className="flex flex-wrap gap-6 mb-3"><div><span className="text-xs text-gray-500">Target body fat</span><p className="text-xl font-bold">{tbf}%</p></div>{profile.targetWaistCm&&<div><span className="text-xs text-gray-500">Target waist</span><p className="text-xl font-bold">{profile.targetWaistCm} cm</p></div>}<div><span className="text-xs text-gray-500">Estimated reach</span><p className="text-xl font-bold">{est??'Not enough data'}</p></div></div>{prog!==null&&<div><div className="flex justify-between text-xs text-gray-500 mb-1"><span>Progress to {tbf}%</span><span>{prog}%</span></div><div className="h-3 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-green-500 rounded-full" style={{width:`${prog}%`}} role="progressbar" aria-valuenow={prog} aria-valuemin={0} aria-valuemax={100}/></div></div>}</div>)
}
