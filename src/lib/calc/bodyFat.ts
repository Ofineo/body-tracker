import type { CheckIn } from '@/types'
function median(v:(number|null)[]):number|null { const n=v.filter((x):x is number=>x!==null); if(!n.length)return null; const s=[...n].sort((a,b)=>a-b),m=Math.floor(s.length/2); return s.length%2?s[m]:(s[m-1]+s[m])/2 }
export function calcBodyFat(c:[number|null,number|null,number|null],a:[number|null,number|null,number|null],t:[number|null,number|null,number|null],age:number):{skinfoldSumMm:number|null;bodyFatPct:number|null} {
  const cm=median(c),am=median(a),tm=median(t)
  if(cm===null||am===null||tm===null)return{skinfoldSumMm:null,bodyFatPct:null}
  const S=cm+am+tm,BD=1.10938-0.0008267*S+0.0000016*S*S-0.0002574*age
  return{skinfoldSumMm:Math.round(S*10)/10,bodyFatPct:Math.round((4.95/BD-4.5)*100*10)/10}
}
export function calcCheckIn(data:Pick<CheckIn,'bodyWeightKg'|'waistCm'|'skinfoldChest'|'skinfoldAbdomen'|'skinfoldThigh'>,age:number,heightCm:number):Pick<CheckIn,'skinfoldSumMm'|'bodyFatPct'|'fatMassKg'|'leanMassKg'|'waistToHeightRatio'> {
  const{skinfoldSumMm,bodyFatPct}=calcBodyFat(data.skinfoldChest,data.skinfoldAbdomen,data.skinfoldThigh,age)
  const fatMassKg=data.bodyWeightKg!==null&&bodyFatPct!==null?Math.round(data.bodyWeightKg*(bodyFatPct/100)*100)/100:null
  const leanMassKg=data.bodyWeightKg!==null&&fatMassKg!==null?Math.round((data.bodyWeightKg-fatMassKg)*100)/100:null
  const waistToHeightRatio=data.waistCm!==null&&heightCm>0?Math.round(data.waistCm/heightCm*1000)/1000:null
  return{skinfoldSumMm,bodyFatPct,fatMassKg,leanMassKg,waistToHeightRatio}
}
