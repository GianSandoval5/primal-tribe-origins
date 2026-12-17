import {institutionSlots,selectInstitutionSlot} from './institution-slots.ts';
import {completed,type Building} from './construction.ts';
import type {Lifecycle} from './lifecycle.ts';
import type {Villager,World,Job} from './world.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
export const MAX_SCHOOLS=10,LESSON_GAIN=3,SPECIALTY_THRESHOLD=60;
export const specialties=['leñador','cantero','constructor'] as const;
export type Specialty=typeof specialties[number];
export type EducationAction='to-school'|'studying'|'to-teach'|'teaching';
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export const canPlaceSchool=(buildings:readonly Building[])=>buildings.filter(b=>b.kind==='escuela').length<MAX_SCHOOLS;
export function canStudy(v:Villager,life:Lifecycle):boolean{
 const target=v.ageYears<18?100:SPECIALTY_THRESHOLD;
 return v.ageYears>=3&&v.job!=='maestro'&&(v.ageYears<18||v.enrolled===true)&&(life.learning.get(v.id)??0)<target&&v.hunger<65&&v.energy>20&&(v.thirst??0)<60&&(v.health??100)>=70&&(v.activity==='trabajar'||v.activity==='descansar');
}
export function canTeach(v:Villager):boolean{return v.ageYears>=18&&v.job==='maestro'&&v.activity==='trabajar'&&v.hunger<65&&v.energy>20&&(v.thirst??0)<60&&(v.health??100)>=70;}
export function schoolGoal(buildings:readonly Building[],grid:Grid,from:Point,reserved:readonly Point[],teacher=false,available?:(b:Building)=>boolean):Building|null{
 if(!teacher&&!available)return selectInstitutionSlot(buildings,'escuela',grid,from,reserved)?.building??null;
 let best:Building|null=null,length=Infinity;
 for(const b of buildings){const p=teacher?b.access:b.center;if(b.kind!=='escuela'||!completed(b)||reserved.some(q=>same(p,q))||available&&!available(b))continue;const path=findPath(grid,from,p);if(path&&path.length<length){best=b;length=path.length;}}
 return best;
}
export interface LessonParticipant {position:Point;educationAction?:EducationAction|null;executing:boolean}
export function recordLessons(life:Lifecycle,w:World,buildings:readonly Building[],agents:ReadonlyMap<string,LessonParticipant>):void{
 const seen=new Set<string>();
 for(const b of buildings){if(b.kind!=='escuela'||!completed(b))continue;
  const teacher=w.villagers.find(v=>{const a=agents.get(v.id);return canTeach(v)&&a?.educationAction==='teaching'&&a.executing&&same(a.position,b.access);});
  if(!teacher)continue;
  for(const slot of institutionSlots(b)){
   const pupil=w.villagers.find(v=>{const a=agents.get(v.id);return !seen.has(v.id)&&canStudy(v,life)&&a?.educationAction==='studying'&&a.executing&&same(a.position,slot);});
   if(!pupil)continue;seen.add(pupil.id);life.learning.set(pupil.id,Math.min(100,(life.learning.get(pupil.id)??0)+LESSON_GAIN));
   if(pupil.ageYears>=18&&(life.learning.get(pupil.id)??0)>=SPECIALTY_THRESHOLD)pupil.enrolled=false;
  }
 }
}
export function canSpecialize(v:Villager,l:Lifecycle|null):boolean{return !!l&&v.ageYears>=18&&!v.specialty&&(specialties as readonly Job[]).includes(v.job)&&(l.learning.get(v.id)??0)>=SPECIALTY_THRESHOLD;}
export function specialize(v:Villager,l:Lifecycle|null):boolean{if(!canSpecialize(v,l))return false;v.specialty=v.job as Specialty;v.enrolled=false;return true;}
export function specialtyBonus(v:Villager):number{return v.ageYears>=18&&v.specialty===v.job?1:0;}
