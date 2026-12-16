import {createInventory} from './inventory.ts';
import type {World,Villager} from './world.ts';
import type {Point} from '../world/navigation.ts';
import type {Tool,ToolOrder} from './workshop.ts';
export const YEAR_TICKS=120,MAX_AGE=80;
export interface DeathRecord {person:Villager;tick:number;position:Point;equipment:Tool[];orders:ToolOrder[]}
export interface Lifecycle {nextYear:Map<string,number>;learning:Map<string,number>;deceased:Map<string,DeathRecord>}
export const createLifecycle=():Lifecycle=>({nextYear:new Map(),learning:new Map(),deceased:new Map()});
export function growingHeight(age:number,sex:Villager['sex']){const adult=sex==='mujer'?1.65:1.76;return age<3?.52:Math.min(adult,.90+(adult-.90)*(age-3)/15);}
export function advanceAges(l:Lifecycle,w:World):Villager[]{
 const expired:Villager[]=[];
 for(const v of w.villagers){
  const due=l.nextYear.get(v.id);
  if(due===undefined){l.nextYear.set(v.id,w.tick+YEAR_TICKS);continue;}
  if(w.tick<due)continue;
  const old=v.ageYears;v.ageYears+=Math.floor((w.tick-due)/YEAR_TICKS)+1;l.nextYear.set(v.id,due+(v.ageYears-old)*YEAR_TICKS);
  if(old<18){v.appearance.height=growingHeight(v.ageYears,v.sex);if(v.ageYears>=18){v.inventory=createInventory(12);v.job='sin asignar';}}
  if(old<60&&v.ageYears>=60)v.job='sin asignar';
  if(v.ageYears>=MAX_AGE)expired.push(v);
 }
 return expired;
}
export function recordLearning(l:Lifecycle,w:World,positions:ReadonlyMap<string,Point>,resting:ReadonlySet<string>){
 for(const v of w.villagers){if(v.ageYears<3||v.ageYears>=18||!resting.has(v.id))continue;const p=positions.get(v.id);if(!p)continue;
  if(w.villagers.some(a=>a.ageYears>=18&&resting.has(a.id)&&positions.has(a.id)&&Math.abs(positions.get(a.id)!.x-p.x)+Math.abs(positions.get(a.id)!.z-p.z)===1))l.learning.set(v.id,Math.min(100,(l.learning.get(v.id)??0)+1));
 }
}
export function archiveDeath(l:Lifecycle,w:World,v:Villager,position:Point,equipment:Tool[],orders:ToolOrder[]){
 if(l.deceased.has(v.id))return false;
 l.deceased.set(v.id,{person:structuredClone(v),tick:w.tick,position:{...position},equipment:[...equipment],orders:structuredClone(orders)});l.nextYear.delete(v.id);return true;
}
