import {findPath,type Grid,type Point} from '../world/navigation.ts';
import {terrainHeight} from '../world/terrain.ts';
import {transfer,quantity,withdraw,freeCapacity,type Inventory} from './inventory.ts';
import {lifeStage} from './identity.ts';
import type {Animal,Fauna} from './fauna.ts';
import type {Villager} from './world.ts';
import type {Husbandry} from './husbandry.ts';
export interface TameTask {animalId:string;slot:number;phase:'feed'|'escort'}
export interface Pen {center:Point;cells:Point[];slots:Point[];tasks:Map<string,TameTask>;husbandry?:Husbandry}
export type TameAction={kind:'pickup'|'feed'|'escort';goal:Point};
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function createPen(grid:Grid,origin:Point,protectedCells:readonly Point[]):Pen|null {
 for(let radius=9;radius<=15;radius++)for(const d of [{x:1,z:1},{x:-1,z:1},{x:1,z:-1},{x:-1,z:-1},{x:0,z:-1},{x:1,z:0},{x:-1,z:0},{x:0,z:1}]){
  const center={x:d.x*radius,z:d.z*radius},cells:Point[]=[];
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)cells.push({x:center.x+x,z:center.z+z});
  if(cells.some(p=>protectedCells.some(q=>same(p,q))||!grid.walkable(p)||Math.abs(terrainHeight(p.x,p.z)-terrainHeight(center.x,center.z))>.5||!findPath(grid,origin,p)))continue;
  return {center,cells,slots:[{x:center.x-1,z:center.z},{x:center.x+1,z:center.z},{x:center.x,z:center.z+1}],tasks:new Map()};
 }
 return null;
}
export function canTame(v:Villager):boolean{return v.job==='domador'&&v.activity==='trabajar'&&['adulto','anciano'].includes(lifeStage(v.ageYears));}
const eligible=(a:Animal)=>a.alive&&!a.domesticated&&a.meat>0&&a.species!=='ciervo';
const occupied=(f:Fauna,p:Point,except?:string)=>f.animals.some(a=>a.id!==except&&a.meat>0&&same(a.position,p));
export function releaseTame(p:Pen,f:Fauna,id:string){const task=p.tasks.get(id);if(task){const a=f.animals.find(a=>a.id===task.animalId);if(a?.owner===id)a.owner=null;p.tasks.delete(id);}}
function available(p:Pen,f:Fauna,index:number,id:string,animal?:string){const slot=p.slots[index];return !!slot&&!occupied(f,slot,animal)&&![...p.tasks].some(([owner,t])=>owner!==id&&t.slot===index);}
export function planTame(p:Pen,f:Fauna,grid:Grid,v:Villager,from:Point,depot:{position:Point;inventory:Inventory}):TameAction|null {
 if(!canTame(v)){releaseTame(p,f,v.id);return null;}
 const task=p.tasks.get(v.id);
 if(task){const a=f.animals.find(a=>a.id===task.animalId),slot=p.slots[task.slot];
  if(a&&slot&&eligible(a)&&a.owner===v.id&&available(p,f,task.slot,v.id,a.id)&&findPath(grid,from,task.phase==='feed'?a.position:slot)&&(task.phase==='escort'?same(a.position,from):quantity(v.inventory,'fruta')>0))return {kind:task.phase,goal:task.phase==='feed'?a.position:slot};
  releaseTame(p,f,v.id);
 }
 let best:{animal:Animal;slot:number;length:number}|null=null;
 for(const a of f.animals){if(!eligible(a)||a.owner!==null)continue;const route=findPath(grid,from,a.position);if(!route)continue;
  for(let i=0;i<p.slots.length;i++){const slot=p.slots[i]!;if(!available(p,f,i,v.id,a.id))continue;const escort=findPath(grid,a.position,slot);if(!escort)continue;const length=route.length+escort.length;if(!best||length<best.length)best={animal:a,slot:i,length};}
 }
 if(!best)return null;
 if(quantity(v.inventory,'fruta')===0)return quantity(depot.inventory,'fruta')>0&&freeCapacity(v.inventory)>0&&findPath(grid,from,depot.position)?{kind:'pickup',goal:depot.position}:null;
 best.animal.owner=v.id;p.tasks.set(v.id,{animalId:best.animal.id,slot:best.slot,phase:'feed'});return {kind:'feed',goal:best.animal.position};
}
export function executeTame(p:Pen,f:Fauna,v:Villager,position:Point,depot:{position:Point;inventory:Inventory},action:TameAction):boolean {
 if(!canTame(v)||!same(position,action.goal))return false;
 if(action.kind==='pickup')return !p.tasks.has(v.id)&&quantity(v.inventory,'fruta')===0&&same(position,depot.position)&&transfer(depot.inventory,v.inventory,'fruta',1);
 const task=p.tasks.get(v.id),a=f.animals.find(a=>a.id===task?.animalId);
 if(!task||!a||!eligible(a)||a.owner!==v.id||task.phase!==action.kind||!available(p,f,task.slot,v.id,a.id))return false;
 if(action.kind==='feed'){if(!same(position,a.position)||!withdraw(v.inventory,'fruta',1))return false;task.phase='escort';return true;}
 if(!same(position,p.slots[task.slot]!)||!same(position,a.position))return false;
 a.domesticated=true;a.owner=null;p.tasks.delete(v.id);return true;
}
// Move the same reserved animal with its handler; never spawn a duplicate.
export function followTame(p:Pen,f:Fauna,id:string,from:Point,to:Point){const task=p.tasks.get(id);if(task?.phase!=='escort'||Math.abs(from.x-to.x)+Math.abs(from.z-to.z)!==1)return;const a=f.animals.find(a=>a.id===task.animalId);if(a&&eligible(a)&&a.owner===id&&same(a.position,from)){a.previous={...a.position};a.position={...to};}}
