import {species,type Animal,type Fauna} from './fauna.ts';
import {canTame,type Pen} from './pen.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import {quantity,freeCapacity,transfer,withdraw,type Inventory} from './inventory.ts';
import type {Villager} from './world.ts';
export interface AnimalCare {sex:'macho'|'hembra';age:number;food:number;cooldown:number;parents:string[]}
export interface Husbandry {nextBirth:number}
export const ADULT_AGE=20,MAX_FEED=80,FEED_AT=35,BREED_FEED=55;
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function enableHusbandry(p:Pen):boolean {if(p.husbandry)return false;p.husbandry={nextBirth:0};return true;}
export function residents(p:Pen,f:Fauna){return f.animals.filter(a=>a.alive&&a.domesticated&&p.slots.some(s=>same(s,a.position)));}
export function tickHusbandry(p:Pen,f:Fauna){
 if(!p.husbandry)return;
 const animals=residents(p,f);
 for(const a of animals){
  if(!a.care){const n=Number(a.id.split('-').at(-1));a.care={sex:n%2===0?'hembra':'macho',age:ADULT_AGE,food:MAX_FEED,cooldown:0,parents:[]};}
  const c=a.care;c.food=Math.max(0,c.food-1);c.cooldown=Math.max(0,c.cooldown-1);
  if(c.food>0&&c.age<ADULT_AGE)c.age++;
 }
 const slot=p.slots.find((s,i)=>!f.animals.some(a=>a.meat>0&&same(s,a.position))&&![...p.tasks.values()].some(t=>t.slot===i));
 if(!slot)return;
 const ready=animals.filter(a=>a.care!.age>=ADULT_AGE&&a.care!.food>=BREED_FEED&&a.care!.cooldown===0);
 for(const a of ready){const b=ready.find(b=>a!==b&&a.species===b.species&&a.care!.sex!==b.care!.sex&&!a.care!.parents.includes(b.id)&&!b.care!.parents.includes(a.id)&&!a.care!.parents.some(id=>b.care!.parents.includes(id)));if(!b)continue;
  let id:string;do{id='cria-'+p.husbandry.nextBirth++;}while(f.animals.some(x=>x.id===id));
  f.animals.push({id,species:a.species,position:{...slot},previous:{...slot},alive:true,domesticated:true,owner:null,meat:species[a.species],care:{sex:p.husbandry.nextBirth%2===0?'hembra':'macho',age:0,food:MAX_FEED,cooldown:0,parents:[a.id,b.id]}});
  for(const parent of [a,b]){parent.care!.food-=15;parent.care!.cooldown=45;}return;
 }
}
export type CareAction={kind:'pickup'|'feed';goal:Point;animalId:string};
type Depot={position:Point;inventory:Inventory};
export function planCare(p:Pen,f:Fauna,grid:Grid,v:Villager,from:Point,depot:Depot):CareAction|null {
 if(!p.husbandry||!canTame(v)||p.tasks.has(v.id))return null;
 const candidates=residents(p,f).filter(a=>a.care&&a.care.food<=FEED_AT).sort((a,b)=>a.care!.food-b.care!.food);
 for(const a of candidates){if(!findPath(grid,from,a.position))continue;
  if(quantity(v.inventory,'fruta')>0)return {kind:'feed',goal:a.position,animalId:a.id};
  if(quantity(depot.inventory,'fruta')>0&&freeCapacity(v.inventory)>0&&findPath(grid,from,depot.position)&&findPath(grid,depot.position,a.position))return {kind:'pickup',goal:depot.position,animalId:a.id};
 }
 return null;
}
export function executeCare(p:Pen,f:Fauna,v:Villager,position:Point,depot:Depot,a:CareAction):boolean {
 if(!p.husbandry||!canTame(v)||p.tasks.has(v.id)||!same(position,a.goal))return false;
 const animal=residents(p,f).find(x=>x.id===a.animalId);if(!animal?.care||animal.care.food>FEED_AT)return false;
 if(a.kind==='pickup')return same(position,depot.position)&&quantity(v.inventory,'fruta')===0&&transfer(depot.inventory,v.inventory,'fruta',Math.min(3,quantity(depot.inventory,'fruta'),freeCapacity(v.inventory)));
 if(!same(position,animal.position)||!withdraw(v.inventory,'fruta',1))return false;
 animal.care.food=MAX_FEED;return true;
}
