import {PLATE_CAPACITY,rawFood,planFoodWork,executeFoodWork,reserveSeat,type Kitchen} from './kitchen.ts';
import {findPath,advanceRoute,type Point} from '../world/navigation.ts';
import type {World,Villager} from './world.ts';
import type {SpatialWorld,AgentTravel} from './spatial.ts';
export type TableAction='collecting'|'cooking'|'waiting'|'carrying'|'serving'|'waiting-meal'|'eating';
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function enableTableService(k:Kitchen,food:number):void{
 if(k.service)return;k.capacity=PLATE_CAPACITY;k.service={phase:food>=PLATE_CAPACITY?'serving':'filling',carrying:new Map(),served:new Map()};
}
const seatOf=(k:Kitchen,id:string):number|undefined=>[...k.reservations].find(([,owner])=>owner===id)?.[0];
export function hasDeliveredPlate(k:Kitchen|null,id:string):boolean{return k?.service?.served.has(id)??false;}
export function hasReservedPlate(k:Kitchen|null,id:string):boolean{return hasDeliveredPlate(k,id)||[...(k?.service?.carrying.values()??[])].includes(id);}
export function totalPlates(k:Kitchen,w:World):number{return w.food+(k.service?.carrying.size??0)+(k.service?.served.size??0);}
// A reserved plate is already debited at the hearth. Refund it exactly once if either participant leaves.
export function reconcileTableService(k:Kitchen,w:World,s:SpatialWorld):void{
 const service=k.service;if(!service)return;
 const people=new Map(w.villagers.map(v=>[v.id,v]));
 for(const [id,seat] of service.served){const v=people.get(id),a=s.agents.get(id),p=k.seats[seat];if(!v||v.activity!=='comer'||k.reservations.get(seat)!==id||!a||!p||!same(a.position,p)){service.served.delete(id);w.food++;}}
 for(const [cookId,dinerId] of service.carrying){const cook=people.get(cookId),diner=people.get(dinerId),seat=seatOf(k,dinerId);
  if(!cook||cook.job!=='cocinero'||cook.ageYears<18||!(cook.activity==='trabajar'||cookId===dinerId&&cook.activity==='comer')||!diner||diner.activity!=='comer'||seat===undefined||service.served.has(dinerId)){service.carrying.delete(cookId);w.food++;}
 }
 if(service.phase==='serving'&&totalPlates(k,w)===0)service.phase='filling';
 const supplies=rawFood(s.depot.inventory)+w.villagers.filter(v=>v.job==='cocinero'&&v.ageYears>=18).reduce((n,v)=>n+rawFood(v.inventory),0);
 if(service.phase==='filling'&&(totalPlates(k,w)>=k.capacity||totalPlates(k,w)>0&&supplies===0))service.phase='serving';
}
function go(s:SpatialWorld,a:AgentTravel,goal:Point,action:TableAction,arrive:()=>boolean):boolean{
 a.destination={...goal};a.route=findPath(s.grid,a.position,goal);a.nextIndex=1;a.blocked=!a.route;a.tableAction=action;
 if(!a.route)return false;
 if(same(a.position,goal)){a.executing=arrive();return a.executing;}
 const t=advanceRoute(a.position,a.route,1,1);a.position=t.position;a.nextIndex=t.nextIndex;return false;
}
function servicePoint(s:SpatialWorld,from:Point,seat:Point,dinerId:string,cookId:string):Point|null{
 const occupied=[...s.agents.entries()].filter(([id])=>id!==dinerId&&id!==cookId).map(([,a])=>a.position);
 let best:Point|null=null,length=Infinity;
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){if(dx===0&&dz===0)continue;const p={x:seat.x+dx,z:seat.z+dz};if(occupied.some(q=>same(q,p)))continue;const route=findPath(s.grid,from,p);if(route&&route.length<length){best=p;length=route.length;}}
 return best;
}
function deliver(k:Kitchen,w:World,s:SpatialWorld,v:Villager,a:AgentTravel,dinerId:string):boolean{
 const service=k.service!,seat=seatOf(k,dinerId),goal=seat===undefined?undefined:k.seats[seat],diner=s.agents.get(dinerId);
 if(!goal||!diner){service.carrying.delete(v.id);w.food++;return false;}
 const point=v.id===dinerId?goal:servicePoint(s,a.position,goal,dinerId,v.id);
 if(!point){a.blocked=true;a.route=null;return false;}
 return go(s,a,point,'carrying',()=>{
  if(!same(diner.position,goal)||k.reservations.get(seat!)!==dinerId||service.served.has(dinerId))return false;
  service.carrying.delete(v.id);service.served.set(dinerId,seat!);a.tableAction='serving';return v.id!==dinerId;
 });
}
function takePlate(k:Kitchen,w:World,s:SpatialWorld,v:Villager,a:AgentTravel,dinerId:string):boolean{
 return go(s,a,k.hearth,'collecting',()=>{
  if(w.food<=0||hasReservedPlate(k,dinerId)||seatOf(k,dinerId)===undefined)return false;
  w.food--;k.service!.carrying.set(v.id,dinerId);a.tableAction='carrying';return v.id!==dinerId;
 });
}
// Return undefined for professions outside the physical table cycle.
export function tableServiceTurn(k:Kitchen,w:World,s:SpatialWorld,v:Villager,a:AgentTravel,serveAvailable=false):boolean|undefined{
 const service=k.service;if(!service)return undefined;
 if(v.activity==='comer'){
  const plate=service.served.get(v.id);
  const occupied=[...s.agents.entries()].filter(([id])=>id!==v.id).map(([,other])=>other.position);
  const seat=plate===undefined?reserveSeat(k,s.grid,v.id,a.position,occupied):k.seats[plate];
  if(!seat){a.blocked=true;a.route=null;return false;}
  if(service.carrying.get(v.id)===v.id)return deliver(k,w,s,v,a,v.id);
  if(v.job==='cocinero'&&v.ageYears>=18&&!hasReservedPlate(k,v.id)&&w.food>0)return takePlate(k,w,s,v,a,v.id);
  return go(s,a,seat,'waiting-meal',()=>{
   if(!service.served.has(v.id))return false;
   service.served.delete(v.id);a.tableAction='eating';return true;
  });
 }
 if(v.job!=='cocinero'||v.activity!=='trabajar')return undefined;
 const carried=service.carrying.get(v.id);if(carried)return deliver(k,w,s,v,a,carried);
 if(serveAvailable||service.phase==='serving'){
  const diner=[...k.reservations].find(([i,id])=>id!==v.id&&!hasReservedPlate(k,id)&&w.villagers.some(p=>p.id===id&&p.activity==='comer')&&same(s.agents.get(id)?.position??{x:Infinity,z:Infinity},k.seats[i]!));
  if(diner&&w.food>0)return takePlate(k,w,s,v,a,diner[1]);
  if(service.phase==='serving')return go(s,a,k.hearth,'waiting',()=>{v.activity='descansar';return true;});
 }
 const plan=planFoodWork(k,v,k.hearth,s.depot,w.food);
 if(!plan){a.blocked=true;a.route=null;return false;}
 return go(s,a,plan.goal,plan.kind==='cook'?'cooking':'collecting',()=>executeFoodWork(k,w,v,k.hearth,s.depot,a.position,plan));
}
export function validTableService(k:Kitchen,w:World):boolean{
 const p=k.service;if(!p)return true;
 if(k.capacity!==PLATE_CAPACITY||!['filling','serving'].includes(p.phase)||!(p.carrying instanceof Map)||!(p.served instanceof Map)||p.carrying.size+p.served.size>k.seats.length)return false;
 const diners=new Set<string>();
 for(const [id,seat] of p.served){if(!Number.isSafeInteger(seat)||seat<0||seat>=k.seats.length||k.reservations.get(seat)!==id||!w.villagers.some(v=>v.id===id))return false;diners.add(id);}
 for(const [id,diner] of p.carrying){if(diners.has(diner)||seatOf(k,diner)===undefined||!w.villagers.some(v=>v.id===id&&v.job==='cocinero'&&v.ageYears>=18)||!w.villagers.some(v=>v.id===diner))return false;diners.add(diner);}
 return true;
}
