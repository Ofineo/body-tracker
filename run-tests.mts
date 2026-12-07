import {calcBodyFat} from './src/lib/calc/bodyFat.ts';
import {generateICS} from './src/lib/export/ics.ts';
import {sevenDayAvgScaleBF} from './src/lib/calc/scaleBF.ts';
import {differenceInDays, parseISO, subDays, format} from 'date-fns';
let p=0,f=0;
function ok(label,got,exp){if(JSON.stringify(got)===JSON.stringify(exp)){console.log('✓',label);p++;}else{console.log('✗',label,'got:',got,'exp:',exp);f++;}}
function nil(label,got){if(got===null){console.log('✓',label);p++;}else{console.log('✗',label,'got:',got,'exp:null');f++;}}
// C1
let r=calcBodyFat([20,null,null],[20,null,null],[10,null,null],40);
const BD1=1.10938-0.0008267*50+0.0000016*2500-0.0002574*40;
ok('C1 BF% S=50 age=40',r.bodyFatPct,Math.round((4.95/BD1-4.5)*100*10)/10);
// C3 median
r=calcBodyFat([12,14,13],[12,14,13],[12,14,13],40);ok('C3 sum=39',r.skinfoldSumMm,39);
// C5 null
r=calcBodyFat([null,null,null],[null,null,null],[null,null,null],40);nil('C5 null',r.skinfoldSumMm);
// C24 ICS
const ics=generateICS();
ok('C24 vcal',ics.includes('BEGIN:VCALENDAR'),true);
ok('C24 4 events',(ics.match(/BEGIN:VEVENT/g)||[]).length>=4,true);
// C14 scale std filter
function mkSR(date,bf,isStd=true){return{id:date+(isStd?'-s':'-n'),date,time:null,bodyWeightKg:80,bodyFatPct:bf,fatMassKg:null,leanMassKg:null,muscleMassKg:null,boneMassKg:null,bodyWaterPct:null,visceralFatRating:null,metabolicAge:null,isStandardReading:isStd,notes:'',createdAt:'',updatedAt:''};}
const r14=[mkSR('2024-01-26',20,true),mkSR('2024-01-27',21,false),mkSR('2024-01-28',22,true),mkSR('2024-01-29',23,false),mkSR('2024-01-30',24,true)];
ok('C14 7d avg std only',sevenDayAvgScaleBF(r14,'2024-02-01'),22);
// C25
function warn(last){if(!last)return true;return differenceInDays(new Date(),parseISO(last))>14;}
ok('C25a',warn(format(subDays(new Date(),15),'yyyy-MM-dd')),true);
ok('C25b',warn(format(new Date(),'yyyy-MM-dd')),false);
console.log(`\nResults: ${p} passed, ${f} failed`);
if(f>0)process.exit(1);
