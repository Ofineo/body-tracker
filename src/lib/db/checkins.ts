import { db } from './index'
import type { CheckIn } from '@/types'
import { v4 as uuidv4 } from 'uuid'
import { calcCheckIn } from '@/lib/calc/bodyFat'
import { getProfile } from './profile'
export async function getAllCheckIns(){return db.checkIns.orderBy('date').toArray()}
export async function getCheckIn(id:string){return db.checkIns.get(id)}
export async function getCheckInByDate(date:string){return db.checkIns.where('date').equals(date).first()}
export async function saveCheckIn(data:Omit<CheckIn,'id'|'createdAt'|'updatedAt'|'skinfoldSumMm'|'bodyFatPct'|'fatMassKg'|'leanMassKg'|'waistToHeightRatio'>):Promise<CheckIn>{
  const now=new Date().toISOString(),calc=calcCheckIn(data,data.ageAtCheckIn,data.heightCmAtCheckIn)
  const ci:CheckIn={...data,...calc,id:uuidv4(),createdAt:now,updatedAt:now}
  await db.checkIns.add(ci);return ci
}
export async function updateCheckIn(id:string,data:Partial<CheckIn>){
  const e=await db.checkIns.get(id);if(!e)throw new Error('not found')
  const m={...e,...data},calc=calcCheckIn(m,m.ageAtCheckIn,m.heightCmAtCheckIn)
  await db.checkIns.put({...m,...calc,updatedAt:new Date().toISOString()})
}
export async function deleteCheckIn(id:string){await db.checkIns.delete(id)}
export async function upsertQuickLog(date:string,fields:{bodyWeightKg?:number|null;sleepHours?:number|null;sleepScore?:number|null;rhr?:number|null}){
  const p=await getProfile(),e=await getCheckInByDate(date)
  if(e){await updateCheckIn(e.id,fields)}
  else{await saveCheckIn({date,bodyWeightKg:fields.bodyWeightKg??null,waistCm:null,chestCm:null,hipsCm:null,thighLeftCm:null,thighRightCm:null,calfLeftCm:null,calfRightCm:null,upperArmRelaxedLeftCm:null,upperArmRelaxedRightCm:null,upperArmFlexedLeftCm:null,upperArmFlexedRightCm:null,neckCm:null,skinfoldChest:[null,null,null],skinfoldAbdomen:[null,null,null],skinfoldThigh:[null,null,null],ageAtCheckIn:p?.age??47,heightCmAtCheckIn:p?.heightCm??180,sleepHours:fields.sleepHours??null,sleepScore:fields.sleepScore??null,rhr:fields.rhr??null,sleepSource:'manual',sleepScoreSource:'manual',rhrSource:'manual',notes:''})}
}
