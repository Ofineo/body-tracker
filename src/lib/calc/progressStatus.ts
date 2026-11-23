import type { CheckIn, TrainingSession, ProgressStatus } from '@/types'
import { nWeekChange } from './trends'
import { isRHRElevated, isSleepLow } from './recovery'
export interface StatusResult{status:ProgressStatus;reason:string;suggestion:string;recoveryContext?:string}
function bestE1RM(s:TrainingSession[]):number|null{let b:number|null=null;for(const ss of s)for(const e of ss.exercises)for(const set of e.sets)if(set.e1rm!==null&&(b===null||set.e1rm>b))b=set.e1rm;return b}
export function computeProgressStatus(c:CheckIn[],s:TrainingSession[],date:string):StatusResult{
  if(c.length<2)return{status:'Not enough data',reason:'Not enough check-ins yet.',suggestion:'Log at least 2 check-ins to start tracking.'}
  const w4=nWeekChange(c,date,4,'waistCm'),b4=nWeekChange(c,date,4,'bodyFatPct'),w3=nWeekChange(c,date,3,'waistCm'),b3=nWeekChange(c,date,3,'bodyFatPct')
  const now=new Date(date).getTime(),ms4=4*7*24*60*60*1000
  const rec=s.filter(x=>now-new Date(x.date).getTime()<ms4),prev=s.filter(x=>{const a=now-new Date(x.date).getTime();return a>=ms4&&a<ms4*2})
  const sd=bestE1RM(rec)!==null&&bestE1RM(prev)!==null&&bestE1RM(rec)!<bestE1RM(prev)!
  const sf=isSleepLow(c,date),rf=isRHRElevated(c,date)
  const rc=(sf||rf)?[sf&&'sleep below 7 h',rf&&'elevated resting heart rate'].filter(Boolean).join(' and ') as string:undefined
  if(sd)return{status:'Losing strength',reason:'Best e1RM decreased over last two 4-week windows.',suggestion:'Review training load and recovery. Consider a deload week.',recoveryContext:rc}
  if((w4!==null&&w4<=-0.5)||(b4!==null&&b4<=-0.5))return{status:'Progressing',reason:'Waist or body fat trending down and strength stable.',suggestion:'Keep current training and nutrition approach.'}
  if((w3===null||Math.abs(w3)<0.5)&&(b3===null||Math.abs(b3)<0.5))return{status:'Flat',reason:'No meaningful change in waist or body fat over 3 weeks.',suggestion:'Review calorie intake or add one extra training session per week.'}
  return{status:'Not enough data',reason:'Not enough data to determine status.',suggestion:'Continue logging daily weight and weekly measurements.'}
}
