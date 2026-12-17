import {completed,type Building} from './construction.ts';
import {builtExpansionLevel,localCell} from './footprint.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import type {World,Villager} from './world.ts';
import type {Lifecycle} from './lifecycle.ts';
export const MAX_DAYCARES=6;
export type DaycareAction='to-play'|'playing'|'to-care'|'supervising';
export interface DaycareAgent {position:Point;destination:Point;executing:boolean;daycareAction?:DaycareAction|null}
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function canPlaceDaycare(buildings:readonly Building[]){return buildings.filter(b=>b.kind==='guardería').length<MAX_DAYCARES;}
export function daycareLocalSlots(b:Building):Point[]{
 if(b.kind!=='guardería')return [];
 const offsets=[{x:-1,z:0},{x:1,z:0},{x:-1,z:-1},{x:1,z:-1},{x:2,z:0},{x:2,z:-1},{x:-2,z:0},{x:-2,z:-1},{x:0,z:-2},{x:2,z:-2},{x:-2,z:-2},{x:0,z:-3}];
 return offsets.slice(0,[4,6,8,11,12][builtExpansionLevel(b)-1]!);
}
export function daycareSlots(b:Building){return daycareLocalSlots(b).map(p=>localCell(b.center,b.rotation,p.x,p.z));}
export function canPlay(v:Villager,w:World,hasTeacher:boolean){
 return v.ageYears>=3&&v.ageYears<12&&v.activity==='descansar'&&v.hunger<65&&v.energy>20&&(v.thirst??0)<60&&(v.health??100)>=70&&(v.ageYears<6||!hasTeacher||w.tick%120<60);
}
export function canSupervise(v:Villager){return v.ageYears>=18&&v.job==='cuidador'&&v.activity==='trabajar'&&v.hunger<65&&v.energy>20&&(v.thirst??0)<60&&(v.health??100)>=70;}
export function selectDaycare(buildings:readonly Building[],grid:Grid,from:Point,reserved:readonly Point[],caregiver=false,available:(b:Building)=>boolean=()=>true){
 let best:{building:Building;point:Point;distance:number}|null=null;
 for(const b of buildings){if(b.kind!=='guardería'||!completed(b)||!available(b))continue;
  for(const point of caregiver?[b.center]:daycareSlots(b)){if(reserved.some(p=>same(p,point)))continue;const path=findPath(grid,from,point);if(path&&(!best||path.length<best.distance))best={building:b,point,distance:path.length};}
 }return best;
}
export function recordDaycare(life:Lifecycle,w:World,buildings:readonly Building[],agents:ReadonlyMap<string,DaycareAgent>){
 const hasTeacher=w.villagers.some(v=>v.ageYears>=18&&v.job==='maestro');
 for(const b of buildings){if(b.kind!=='guardería'||!completed(b))continue;
  const supervisor=w.villagers.find(v=>{const a=agents.get(v.id);return canSupervise(v)&&a?.executing&&a.daycareAction==='supervising'&&same(a.position,b.center);});if(!supervisor)continue;
  for(const p of daycareSlots(b)){const child=w.villagers.find(v=>{const a=agents.get(v.id);return canPlay(v,w,hasTeacher)&&a?.executing&&a.daycareAction==='playing'&&same(a.position,p);});if(!child)continue;
   if(w.tick%3===0)life.learning.set(child.id,Math.min(100,(life.learning.get(child.id)??0)+1));
   if(child.hunger>=35&&w.food>0){w.food--;child.hunger=Math.max(0,child.hunger-35);}
  }
 }
}
