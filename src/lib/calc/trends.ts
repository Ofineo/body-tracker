import type { CheckIn } from '@/types'
import { parseISO, differenceInDays, subDays, format } from 'date-fns'
export function sevenDayAvgWeight(c:CheckIn[],date:string):number|null{const d=parseISO(date),w=c.filter(x=>{const diff=differenceInDays(d,parseISO(x.date));return diff>=0&&diff<=6&&x.bodyWeightKg!==null});if(w.length<3)return null;return Math.round(w.reduce((s,x)=>s+x.bodyWeightKg!,0)/w.length*100)/100}
export function nearestAtOrBefore(c:CheckIn[],date:string):CheckIn|null{const d=parseISO(date);return c.filter(x=>parseISO(x.date)<=d).sort((a,b)=>b.date.localeCompare(a.date))[0]??null}
export function nWeekChange(c:CheckIn[],date:string,weeks:number,field:keyof CheckIn):number|null{const cur=nearestAtOrBefore(c,date),past=nearestAtOrBefore(c,format(subDays(parseISO(date),weeks*7),'yyyy-MM-dd'));if(!cur||!past)return null;const a=cur[field]as number|null,b=past[field]as number|null;if(a===null||b===null)return null;return Math.round((a-b)*100)/100}
export function weeklyRate(c:CheckIn[],date:string,weeks:number,field:keyof CheckIn):number|null{const ch=nWeekChange(c,date,weeks,field);return ch===null?null:Math.round(ch/weeks*1000)/1000}
export function allSevenDayAvgs(c:CheckIn[]):{date:string;avg:number}[]{return c.map(x=>({date:x.date,avg:sevenDayAvgWeight(c,x.date)})).filter((x):x is{date:string;avg:number}=>x.avg!==null)}
