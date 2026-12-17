import {findPath,type Grid,type Point} from '../world/navigation.ts';
import {completed,needsConstruction,planBuild,executeBuild,type Building,type BuildAction} from './construction.ts';
import type {Inventory} from './inventory.ts';
import type {Villager} from './world.ts';
export interface CrewSlot {buildingId:string;point:Point}
export type Crews=Map<string,CrewSlot>;
type Depot={position:Point;inventory:Inventory};
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export const crewCapacity=(_b:Building)=>2; // Only huts currently have construction mechanics.
export function canBuild(v:Villager){return v.job==='constructor'&&v.activity==='trabajar'&&Number.isFinite(v.ageYears)&&v.ageYears>=18;}
export function workPoints(b:Building):Point[]{
 const xs=b.footprint.map(p=>p.x),zs=b.footprint.map(p=>p.z);
 return [b.access,...[{x:Math.max(...xs)+1,z:b.center.z},{x:Math.min(...xs)-1,z:b.center.z},{x:b.center.x,z:Math.max(...zs)+1},{x:b.center.x,z:Math.min(...zs)-1}].filter(p=>!same(p,b.access))];
}
export function releaseCrew(crews:Crews,id:string){crews.delete(id);}
export function pruneCrews(crews:Crews,buildings:readonly Building[],workers:readonly Villager[]){
 for(const [id,s] of crews)if(!workers.some(v=>v.id===id&&canBuild(v))||!buildings.some(b=>b.id===s.buildingId&&needsConstruction(b)))crews.delete(id);
}
export function reserveCrew(crews:Crews,buildings:readonly Building[],grid:Grid,v:Villager,from:Point,depot:Depot,excluded:readonly Point[],allowed:(p:Point)=>boolean=()=>true):{building:Building;slot:CrewSlot;action:Exclude<BuildAction,{kind:'wait'}>}|null{
 if(!canBuild(v)){releaseCrew(crews,v.id);return null;}
 const valid=(b:Building,p:Point)=>allowed(p)&&grid.walkable(p)&&!excluded.some(q=>same(p,q))&&!buildings.some(other=>other!==b&&(same(p,other.access)||other.footprint.some(q=>same(p,q))))&&![...crews].some(([id,s])=>id!==v.id&&same(p,s.point));
 const assess=(b:Building,p:Point)=>{if(!needsConstruction(b)||!valid(b,p))return null;const action=planBuild(b,v.inventory,depot,p);if(action.kind==='wait')return null;const route=findPath(grid,from,action.goal);if(!route||!findPath(grid,depot.position,p))return null;return {action,length:route.length};};
 const old=crews.get(v.id),existing=buildings.find(b=>b.id===old?.buildingId);
 if(old&&existing&&workPoints(existing).some(p=>same(p,old.point))){const a=assess(existing,old.point);if(a)return {building:existing,slot:old,action:a.action};}
 releaseCrew(crews,v.id);
 let best:{building:Building;slot:CrewSlot;action:Exclude<BuildAction,{kind:'wait'}>;priority:number;length:number}|null=null;
 for(const b of buildings){if(!needsConstruction(b)||[...crews.values()].filter(s=>s.buildingId===b.id).length>=crewCapacity(b))continue;
  const priority=completed(b)?2:b.stage>0||b.work>0?0:1;
  for(const p of workPoints(b)){const a=assess(b,p);if(!a)continue;
   if(!best||priority<best.priority||(priority===best.priority&&a.length<best.length))best={building:b,slot:{buildingId:b.id,point:{...p}},action:a.action,priority,length:a.length};
  }
 }
 if(best)crews.set(v.id,best.slot);return best;
}
export function executeCrew(crews:Crews,b:Building,v:Villager,depot:Depot,position:Point,action:BuildAction,rate=1):boolean{
 const slot=crews.get(v.id);if(!canBuild(v)||!slot||slot.buildingId!==b.id||!workPoints(b).some(p=>same(p,slot.point)))return false;
 const ok=executeBuild(b,v.inventory,depot,position,action,rate,slot.point);
 if(!needsConstruction(b))for(const [id,s] of crews)if(s.buildingId===b.id)crews.delete(id);
 return ok;
}
