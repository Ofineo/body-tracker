import type { CheckIn, TrainingSession, MuscleGroup } from '@/types'
import { parseISO, differenceInDays } from 'date-fns'
import { nWeekChange } from './trends'
export interface MuscleFocusItem{muscleGroup:MuscleGroup;reason:string}
export function weeklyVolumeScore(s:TrainingSession[],date:string):Record<MuscleGroup,number>{const d=parseISO(date),r=s.filter(x=>differenceInDays(d,parseISO(x.date))<7),sc:Record<string,number>={};for(const ss of r)for(const e of ss.exercises)sc[e.muscleGroup]=(sc[e.muscleGroup]??0)+e.sets.filter(x=>x.isHardSet).length;return sc as Record<MuscleGroup,number>}
export function sessionsPerWeek(s:TrainingSession[],date:string):number{const d=parseISO(date);return s.filter(x=>differenceInDays(d,parseISO(x.date))<7).length}
export function muscleFocusItems(c:CheckIn[],s:TrainingSession[],date:string):MuscleFocusItem[]{
  const items:MuscleFocusItem[]=[],v=weeklyVolumeScore(s,date)
  const all:MuscleGroup[]=['chest','back','shoulders','arms','core','quads','hamstrings','glutes','calves']
  for(const mg of all){const n=v[mg]??0;if(n<6)items.push({muscleGroup:mg,reason:`Low weekly volume: ${n} hard sets (target >= 6)`})}
  const sm:Partial<Record<keyof CheckIn,MuscleGroup>>={thighLeftCm:'quads',thighRightCm:'quads',calfLeftCm:'calves',calfRightCm:'calves',upperArmFlexedLeftCm:'arms',upperArmFlexedRightCm:'arms'}
  for(const[f,mg]of Object.entries(sm)as[keyof CheckIn,MuscleGroup][]){const ch=nWeekChange(c,date,8,f),sw=s.filter(x=>differenceInDays(parseISO(date),parseISO(x.date))<56&&x.exercises.some(e=>e.muscleGroup===mg)).length/8;if(ch!==null&&ch<0.5&&sw<2&&!items.find(i=>i.muscleGroup===mg&&i.reason.startsWith('Lag')))items.push({muscleGroup:mg,reason:'Lagging site: < 0.5 cm gain over 8 weeks with < 2 sessions/week'})}
  const ch=v['chest']??0,bk=v['back']??0,up=ch+bk+(v['shoulders']??0)+(v['arms']??0),lo=(v['quads']??0)+(v['hamstrings']??0)+(v['glutes']??0)+(v['calves']??0)
  if(lo>0&&up/lo>1.5)items.push({muscleGroup:'back',reason:'Balance gap: upper body exceeds lower body by >1.5x'})
  if(bk>0&&ch/bk>1.5)items.push({muscleGroup:'back',reason:'Balance gap: chest sets exceed back sets by >1.5x'})
  return items
}
