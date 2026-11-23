import { parseISO, differenceInDays, getDay } from 'date-fns'
import type { CheckIn, Profile } from '@/types'
export interface DueItem{label:string;key:string}
export function getDueToday(today:string,c:CheckIn[],p:Profile):DueItem[]{
  const items:DueItem[]=[],d=parseISO(today)
  items.push({label:'Log body weight',key:'weight'})
  if(p.recoveryTrackingEnabled){items.push({label:'Log sleep hours',key:'sleep'});items.push({label:'Log resting heart rate',key:'rhr'})}
  if(getDay(d)===0)items.push({label:'Measure waist',key:'waist'})
  const ll=c.filter(x=>x.thighLeftCm!==null).sort((a,b)=>b.date.localeCompare(a.date))[0]
  if(!ll||differenceInDays(d,parseISO(ll.date))>=14)items.push({label:'Measure limbs and chest',key:'limbs'})
  const lf=c.filter(x=>x.skinfoldChest[0]!==null).sort((a,b)=>b.date.localeCompare(a.date))[0]
  if(!lf||differenceInDays(d,parseISO(lf.date))>=28)items.push({label:'Full measurements + body fat',key:'full'})
  return items
}
