import {calcBodyFat} from '/home/ofineo/body-progress-tracker/src/lib/calc/bodyFat.ts';
import {sevenDayAvgWeight} from '/home/ofineo/body-progress-tracker/src/lib/calc/trends.ts';
import {recoveryBaseline, isRHRElevated} from '/home/ofineo/body-progress-tracker/src/lib/calc/recovery.ts';
import {generateICS} from '/home/ofineo/body-progress-tracker/src/lib/export/ics.ts';
import {filterStandard, sevenDayAvgScaleBF, scaleBFNoiseBand, matchedPairDiff, leanMassCrossCheck} from '/home/ofineo/body-progress-tracker/src/lib/calc/scaleBF.ts';
import {differenceInDays, parseISO, subDays, format} from 'date-fns';

let pass = 0, fail = 0;
function assert(label: string, got: unknown, expected: unknown) {
  if (JSON.stringify(got) === JSON.stringify(expected)) { console.log('✓', label); pass++; }
  else { console.log('✗', label, '| got:', got, 'expected:', expected); fail++; }
}
function assertNull(label: string, got: unknown) {
  if (got === null) { console.log('✓', label); pass++; }
  else { console.log('✗', label, '| got:', got, 'expected: null'); fail++; }
}

function mkCI(date: string, bw: number | null, bf?: number | null, lean?: number | null, rhr?: number | null, waist?: number | null) {
  return {id:date,date,bodyWeightKg:bw,waistCm:waist??null,chestCm:null,hipsCm:null,thighLeftCm:null,thighRightCm:null,calfLeftCm:null,calfRightCm:null,upperArmRelaxedLeftCm:null,upperArmRelaxedRightCm:null,upperArmFlexedLeftCm:null,upperArmFlexedRightCm:null,neckCm:null,skinfoldChest:[null,null,null] as [null,null,null],skinfoldAbdomen:[null,null,null] as [null,null,null],skinfoldThigh:[null,null,null] as [null,null,null],skinfoldSumMm:null,bodyFatPct:bf??null,fatMassKg:null,leanMassKg:lean??null,waistToHeightRatio:null,ageAtCheckIn:40,heightCmAtCheckIn:180,sleepHours:null,sleepScore:null,rhr:rhr??null,sleepSource:'manual' as const,sleepScoreSource:'manual' as const,rhrSource:'manual' as const,notes:'',createdAt:'',updatedAt:''};
}
function mkSR(date: string, bf: number | null, isStd=true, lean: number | null = null) {
  return {id:date+(isStd?'-s':'-n'),date,time:null,bodyWeightKg:80,bodyFatPct:bf,fatMassKg:null,leanMassKg:lean,muscleMassKg:null,boneMassKg:null,bodyWaterPct:null,visceralFatRating:null,metabolicAge:null,isStandardReading:isStd,notes:'',createdAt:'',updatedAt:''};
}
function datesBack(n: number, anchor: string) {
  return Array.from({length:n},(_,i)=>format(subDays(new Date(anchor),n-1-i),'yyyy-MM-dd'));
}

// Cases 1-5: body fat
let r = calcBodyFat([20,null,null],[20,null,null],[10,null,null],40);
const BD1=1.10938-0.0008267*50+0.0000016*2500-0.0002574*40;
assert('C1 BF% S=50 age=40', r.bodyFatPct, Math.round((4.95/BD1-4.5)*100*10)/10);
r = calcBodyFat([30,null,null],[30,null,null],[20,null,null],47);
const BD2=1.10938-0.0008267*80+0.0000016*6400-0.0002574*47;
assert('C2 BF% S=80 age=47', r.bodyFatPct, Math.round((4.95/BD2-4.5)*100*10)/10);
r = calcBodyFat([12,14,13],[12,14,13],[12,14,13],40);
assert('C3 median [12,14,13] sum=39', r.skinfoldSumMm, 39);
r = calcBodyFat([null,14,null],[null,14,null],[null,14,null],40);
assert('C4 [null,14,null] sum=42', r.skinfoldSumMm, 42);
r = calcBodyFat([null,null,null],[null,null,null],[null,null,null],40);
assertNull('C5 all-null', r.skinfoldSumMm);

// Cases 6-7: 7-day weight avg
let cis = [mkCI('2024-01-01',80),mkCI('2024-01-02',81),mkCI('2024-01-03',82)];
assert('C6 7d avg 3 entries', sevenDayAvgWeight(cis,'2024-01-07'), 81);
cis = [mkCI('2024-01-01',80),mkCI('2024-01-02',81)];
assertNull('C7 7d avg 2 entries', sevenDayAvgWeight(cis,'2024-01-07'));

// Cases 8-9: recovery baseline
let rcis = datesBack(14,'2024-01-28').map(d=>mkCI(d,null,null,null,55));
assert('C8 baseline 14 entries', recoveryBaseline(rcis,'2024-01-28','rhr'), 55);
rcis = datesBack(13,'2024-01-28').map(d=>mkCI(d,null,null,null,55));
assertNull('C9 baseline 13 entries', recoveryBaseline(rcis,'2024-01-28','rhr'));

// Cases 10-11: RHR elevated
const baseCIs = datesBack(14,'2024-01-25').map(d=>mkCI(d,null,null,null,55));
const elevated3 = [...baseCIs, mkCI('2024-01-26',null,null,null,61), mkCI('2024-01-27',null,null,null,61), mkCI('2024-01-28',null,null,null,61)];
assert('C10 RHR 3 consec elevated', isRHRElevated(elevated3,'2024-01-28'), true);
const elevated2 = [...baseCIs, mkCI('2024-01-27',null,null,null,61), mkCI('2024-01-28',null,null,null,61)];
assert('C11 RHR 2 consec not elevated', isRHRElevated(elevated2,'2024-01-28'), false);

// Cases 14-21: scale BF
const r14 = [mkSR('2024-01-26',20,true),mkSR('2024-01-27',21,false),mkSR('2024-01-28',22,true),mkSR('2024-01-29',23,false),mkSR('2024-01-30',24,true)];
assert('C14 std filter 7d avg (expect 22)', sevenDayAvgScaleBF(r14,'2024-02-01'), 22);
const r15 = [mkSR('2024-01-26',20),mkSR('2024-01-27',21)];
assertNull('C15 7d avg <3 std', sevenDayAvgScaleBF(r15,'2024-02-01'));
const r16 = Array.from({length:14},(_,i)=>mkSR(format(subDays(new Date('2024-02-01'),13-i),'yyyy-MM-dd'),20));
const b16 = scaleBFNoiseBand(r16,'2024-02-01');
assert('C16 noise band 14 readings', b16?.mean, 20); assert('C16 noise band sd=0', b16?.sd, 0);
const r17 = Array.from({length:13},(_,i)=>mkSR(format(subDays(new Date('2024-02-01'),12-i),'yyyy-MM-dd'),20));
assertNull('C17 noise band 13 readings', scaleBFNoiseBand(r17,'2024-02-01'));
const ci18=[mkCI('2024-02-01',null,18.0)]; const sr18=[mkSR('2024-02-01',20.5)];
assert('C18 matched-pair diff -2.5', matchedPairDiff(ci18,sr18,'2024-02-01'), -2.5);
const ci19=[mkCI('2024-01-30',null,18.0)]; const sr19=[mkSR('2024-02-01',20.5)];
assertNull('C19 matched-pair 2-day gap', matchedPairDiff(ci19,sr19,'2024-02-01'));
const ci20=[mkCI('2024-02-01',null,null,69)]; const sr20=[mkSR('2024-02-01',null,true,72)];
assert('C20 lean cross-check diff=3', leanMassCrossCheck(ci20,sr20,'2024-02-01'), 3);
const ci21=[mkCI('2024-02-01',null,null,70.5)]; const sr21=[mkSR('2024-02-01',null,true,72)];
assert('C21 lean cross-check diff<=2', (leanMassCrossCheck(ci21,sr21,'2024-02-01') ?? 999) <= 2, true);

// Scale form validation — cases 22-23
const RANGES: Record<string,[number,number]> = {bodyWeightKg:[40,200],bodyFatPct:[3,60],fatMassKg:[2,100],leanMassKg:[20,150],muscleMassKg:[10,120],bodyWaterPct:[30,80]};
function scaleWarn(fields: Record<string,number|null>): string[] {
  return Object.entries(fields).filter(([f,v])=>{ if(v===null)return false; const r=RANGES[f]; return r&&(v<r[0]||v>r[1]); }).map(([f,v])=>`${f} out of range`);
}
assert('C22 BF%=65 warns', scaleWarn({bodyFatPct:65}).length > 0, true);
assert('C23 BF%=20 no warn', scaleWarn({bodyFatPct:20}).length, 0);

// Case 24: ICS
const ics = generateICS();
assert('C24 ICS VCALENDAR', ics.includes('BEGIN:VCALENDAR'), true);
assert('C24 ICS >=4 events', (ics.match(/BEGIN:VEVENT/g)||[]).length >= 4, true);

// Case 25: backup warning
function warnBackup(last: string|null): boolean {
  if(!last) return true;
  return differenceInDays(new Date(), parseISO(last)) > 14;
}
assert('C25a 15 days warns', warnBackup(format(subDays(new Date(),15),'yyyy-MM-dd')), true);
assert('C25b today no warn', warnBackup(format(new Date(),'yyyy-MM-dd')), false);
assert('C25c null warns', warnBackup(null), true);
assert('C25d 14-day boundary', warnBackup(format(subDays(new Date(),14),'yyyy-MM-dd')), false);

console.log(`\nResults: ${pass} passed, ${fail} failed`);
if(fail > 0) process.exit(1);
