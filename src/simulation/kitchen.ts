import {deposit,withdraw,transfer,quantity,freeCapacity,type Inventory} from './inventory.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import type {World,Villager} from './world.ts';
import {gatheringBatch,prepareGatherer,recordGatherDelivery} from './gathering.ts';
export const PLATE_CAPACITY=20,COOK_BATCH=5;
export interface TableService {phase:'filling'|'serving';carrying:Map<string,string>;served:Map<string,number>}
export interface Kitchen { hearth:Point; seats:Point[]; reservations:Map<number,string>; capacity:number; buildingId?:string; service?:TableService }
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
export type Raw='carne'|'fruta'|'peces';
const raw=['carne','fruta','peces'] as const;
export const rawFood=(bag:Readonly<Inventory>)=>raw.reduce((n,r)=>n+quantity(bag,r),0);
export const rawSpace=(bag:Inventory)=>Math.max(0,Math.min(freeCapacity(bag),bag.unlimited?freeCapacity(bag):Math.floor(bag.capacity/4)-raw.reduce((n,r)=>n+quantity(bag,r),0)));
export type FoodAction={kind:'gather'|'store'|'pickup'|'cook';resource:Raw;goal:Point};
export function planFoodWork(k:Kitchen|null,v:Villager,source:Point,depot:{position:Point;inventory:Inventory},food:number):FoodAction|null {
 if(v.job==='recolector'||v.job==='cazador'){
  const resource=v.job==='recolector'?'fruta':'carne';
  const carried=raw.find(r=>quantity(v.inventory,r)>0);
  if(carried)return rawSpace(depot.inventory)>0?{kind:'store',resource:carried,goal:depot.position}:null;
  if(freeCapacity(v.inventory)>0&&rawSpace(depot.inventory)>0)return {kind:'gather',resource,goal:source};
 }
 if(k&&v.job==='cocinero'&&food+(k.service?.carrying.size??0)+(k.service?.served.size??0)<k.capacity&&(!k.service||k.service.phase==='filling')){
  const carried=raw.find(r=>quantity(v.inventory,r)>0);
  if(carried)return {kind:'cook',resource:carried,goal:k.hearth};
  const available=[...raw].sort((a,b)=>quantity(depot.inventory,b)-quantity(depot.inventory,a)||Number(b==='peces')-Number(a==='peces')).find(r=>quantity(depot.inventory,r)>0);
  if(available&&freeCapacity(v.inventory)>0)return {kind:'pickup',resource:available,goal:depot.position};
 }
 return null;
}
export function executeFoodWork(k:Kitchen|null,w:World,v:Villager,source:Point,depot:{position:Point;inventory:Inventory},position:Point,action:FoodAction):boolean {
 const current=planFoodWork(k,v,source,depot,w.food);
 if(!current||current.kind!==action.kind||current.resource!==action.resource||!same(position,current.goal))return false;
 switch(current.kind){
  case 'gather':{if(v.job==='recolector')prepareGatherer(v);return deposit(v.inventory,current.resource,Math.min(v.job==='recolector'?gatheringBatch(v):4,freeCapacity(v.inventory)));}
  case 'store':{const before=quantity(v.inventory,current.resource);const ok=transfer(v.inventory,depot.inventory,current.resource,Math.min(before,rawSpace(depot.inventory)));if(ok&&v.job==='recolector'&&current.resource==='fruta'&&before>0&&quantity(v.inventory,'fruta')===0)recordGatherDelivery(v);return ok;}
  case 'pickup':{if(!k)return false;if(!k.service)return transfer(depot.inventory,v.inventory,current.resource,Math.min(8,quantity(depot.inventory,current.resource),freeCapacity(v.inventory)));v.inventory.capacity=Math.max(v.inventory.capacity,PLATE_CAPACITY);let left=Math.min(k.capacity-w.food-k.service.carrying.size-k.service.served.size-rawFood(v.inventory),freeCapacity(v.inventory)),moved=0;for(const r of [current.resource,...raw.filter(r=>r!==current.resource)]){const amount=Math.min(left,quantity(depot.inventory,r));if(amount>0&&transfer(depot.inventory,v.inventory,r,amount)){left-=amount;moved+=amount;}}return moved>0;}
  case 'cook':{if(!k)return false;if(!k.service){if(!withdraw(v.inventory,current.resource,1))return false;w.food++;return true;}let left=Math.min(COOK_BATCH,k.capacity-w.food-k.service.carrying.size-k.service.served.size,rawFood(v.inventory)),cooked=0;for(const r of raw){const amount=Math.min(left,quantity(v.inventory,r));if(amount>0&&withdraw(v.inventory,r,amount)){left-=amount;cooked+=amount;}}w.food+=cooked;if(w.food+k.service.carrying.size+k.service.served.size>=k.capacity)k.service.phase='serving';return cooked>0;}
 }
}
