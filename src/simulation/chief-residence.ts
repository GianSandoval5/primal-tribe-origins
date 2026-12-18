import {completed,buildingStages,type Building,type Rotation} from './construction.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import type {SpatialWorld} from './spatial.ts';
import type {Villager} from './world.ts';
export type ChiefLeisure='rocking'|'hammock'|'pool'|'fire';
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function privateResidenceGrid(grid:Grid,buildings:readonly Building[],isChief:boolean):Grid{
 if(isChief)return grid;
 const houses=buildings.filter(b=>b.kind==='casa del jefe'&&completed(b));
 return {...grid,canStep:(a,b)=>grid.canStep?.(a,b)!==false&&houses.every(h=>!h.footprint.some(p=>same(p,b))||h.footprint.some(p=>same(p,a)))};
}
export function chiefLeisureGoal(b:Building,tick:number):{action:ChiefLeisure;point:Point}{
 const actions=['rocking','hammock','pool','fire'] as const,action=actions[Math.floor(tick/14)%actions.length]!;
 const offsets={rocking:{x:1,z:0},hammock:{x:-1,z:0},pool:{x:1,z:-1},fire:{x:-1,z:1}};
 const o=offsets[action],dx=(b.access.x-b.center.x)/2,dz=(b.access.z-b.center.z)/2;
 return {action,point:{x:b.center.x+o.x*dz+o.z*dx,z:b.center.z-o.x*dx+o.z*dz}};
}
// Called only for newly created games. All ordinary siting restrictions apply.
export function foundChiefResidence(s:SpatialWorld,place:(id:string,center:Point,rotation:Rotation)=>Building|null):Building|null{
 const existing=s.buildings.find(b=>b.kind==='casa del jefe');if(existing)return existing;
 if(!s.territory)return null;
 // Prefer the western residential plot, away from the founding work routes.
 const preferred=place('chief-founder',{x:-6,z:-4},0);if(preferred){preferred.stage=buildingStages(preferred.kind).length;return preferred;}
 for(let r=5;r<=11;r++)for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){
  if(Math.max(Math.abs(x),Math.abs(z))!==r)continue;
  for(const rotation of [0,1,2,3] as const){const b=place('chief-founder', {x,z},rotation);if(!b)continue;b.stage=buildingStages(b.kind).length;return b;}
 }
 return null;
}
export function chiefRest(b:Building|undefined,v:Villager,chiefId:string|null|undefined):boolean{return !!b&&completed(b)&&v.id===chiefId&&v.ageYears>=18&&v.activity==='descansar';}
