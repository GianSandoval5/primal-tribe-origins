import {deposit,withdraw,transfer,quantity,freeCapacity,type Inventory} from './inventory.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import type {World,Villager} from './world.ts';
export interface Kitchen { hearth:Point; seats:Point[]; reservations:Map<number,string>; capacity:number }
export function createKitchen():Kitchen {return {hearth:{x:0,z:-4},seats:[{x:2,z:0},{x:0,z:2},{x:-2,z:0},{x:0,z:-2}],reservations:new Map(),capacity:80};}
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function releaseSeat(k:Kitchen,id:string){for(const [seat,owner] of k.reservations)if(owner===id)k.reservations.delete(seat);}
export function reserveSeat(k:Kitchen,grid:Grid,id:string,from:Point,occupied:readonly Point[]):Point|null {
 let best=-1,length=Infinity;
 for(let i=0;i<k.seats.length;i++){
  const p=k.seats[i]!,owner=k.reservations.get(i);
  if((owner!==undefined&&owner!==id)||occupied.some(q=>same(p,q)))continue;
  const path=findPath(grid,from,p);if(!path)continue;
  if(owner===id)return p;
  if(path.length<length){best=i;length=path.length;}
 }
 releaseSeat(k,id);if(best<0)return null;k.reservations.set(best,id);return k.seats[best]!;
}
type Raw='carne'|'fruta'|'peces';
const raw=['carne','fruta','peces'] as const;
export const rawSpace=(bag:Inventory)=>Math.max(0,Math.min(freeCapacity(bag),Math.floor(bag.capacity/4)-raw.reduce((n,r)=>n+quantity(bag,r),0)));
export type FoodAction={kind:'gather'|'store'|'pickup'|'cook';resource:Raw;goal:Point};
export function planFoodWork(k:Kitchen,v:Villager,source:Point,depot:{position:Point;inventory:Inventory},food:number):FoodAction|null {
 if(v.job==='recolector'||v.job==='cazador'){
  const resource=v.job==='recolector'?'fruta':'carne';
  const carried=raw.find(r=>quantity(v.inventory,r)>0);
  if(carried)return rawSpace(depot.inventory)>0?{kind:'store',resource:carried,goal:depot.position}:null;
  if(freeCapacity(v.inventory)>0&&rawSpace(depot.inventory)>0)return {kind:'gather',resource,goal:source};
 }
 if(v.job==='cocinero'&&food<k.capacity){
  const carried=raw.find(r=>quantity(v.inventory,r)>0);
  if(carried)return {kind:'cook',resource:carried,goal:k.hearth};
  const available=raw.find(r=>quantity(depot.inventory,r)>0);
  if(available&&freeCapacity(v.inventory)>0)return {kind:'pickup',resource:available,goal:depot.position};
 }
 return null;
}
export function executeFoodWork(k:Kitchen,w:World,v:Villager,source:Point,depot:{position:Point;inventory:Inventory},position:Point,action:FoodAction):boolean {
 const current=planFoodWork(k,v,source,depot,w.food);
 if(!current||current.kind!==action.kind||current.resource!==action.resource||!same(position,current.goal))return false;
 switch(current.kind){
  case 'gather':return deposit(v.inventory,current.resource,Math.min(4,freeCapacity(v.inventory)));
  case 'store':return transfer(v.inventory,depot.inventory,current.resource,Math.min(quantity(v.inventory,current.resource),rawSpace(depot.inventory)));
  case 'pickup':return transfer(depot.inventory,v.inventory,current.resource,Math.min(8,quantity(depot.inventory,current.resource),freeCapacity(v.inventory)));
  case 'cook':if(!withdraw(v.inventory,current.resource,1))return false;w.food++;return true;
 }
}
