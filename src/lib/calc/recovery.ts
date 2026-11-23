import type { CheckIn } from '@/types'
import { parseISO, differenceInDays } from 'date-fns'
function win(c:CheckIn[],date:string,days:number){const d=parseISO(date);return c.filter(x=>{const diff=differenceInDays(d,parseISO(x.date));return diff>=0&&diff<days})}
export function sevenDayAvgSleep(c:CheckIn[],date:string):number|null{const e=win(c,date,7).filter(x=>x.sleepHours!==null);if(e.length<3)return null;return Math.round(e.reduce((s,x)=>s+x.sleepHours!,0)/e.length*10)/10}
export function sevenDayAvgRHR(c:CheckIn[],date:string):number|null{const e=win(c,date,7).filter(x=>x.rhr!==null);if(e.length<3)return null;return Math.round(e.reduce((s,x)=>s+x.rhr!,0)/e.length)}
export function recoveryBaseline(c:CheckIn[],date:string,field:'sleepHours'|'rhr'):number|null{const e=win(c,date,28).filter(x=>x[field]!==null);if(e.length<14)return null;return Math.round(e.reduce((s,x)=>s+(x[field]as number),0)/e.length*10)/10}
export function isSleepLow(c:CheckIn[],date:string):boolean{const a=sevenDayAvgSleep(c,date);return a!==null&&a<7}
export function isRHRElevated(c:CheckIn[],date:string):boolean{const bl=recoveryBaseline(c,date,'rhr');if(bl===null)return false;const d=parseISO(date),r=c.filter(x=>{const diff=differenceInDays(d,parseISO(x.date));return diff>=0&&diff<14&&x.rhr!==null}).sort((a,b)=>b.date.localeCompare(a.date));let n=0;for(const e of r){if(e.rhr!>=bl+5){n++;if(n>=3)return true}else break}return false}
