import {createInventory,freeCapacity,quantity,transfer,withdraw,type Inventory} from './inventory.ts';
import {terrainHeight} from '../world/terrain.ts';
import type {Grid,Point} from '../world/navigation.ts';
export type Rotation=0|1|2|3;
export type Material='madera'|'piedra';
const materials=['madera','piedra'] as const;
export const hutStages=[
 {name:'marcado',madera:0,piedra:0,work:1},
 {name:'base',madera:2,piedra:4,work:3},
 {name:'postes',madera:4,piedra:0,work:4},
 {name:'paredes',madera:4,piedra:2,work:4},
 {name:'techo',madera:2,piedra:0,work:3},
 {name:'acabados',madera:0,piedra:0,work:2}
] as const;
export interface Building {id:string;kind:'cabaña';center:Point;rotation:Rotation;footprint:Point[];access:Point;stage:number;work:number;materials:Inventory}
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function completed(b:Building):boolean {return b.stage>=hutStages.length;}
export function placeHut(buildings:Building[],grid:Grid,id:string,center:Point,rotation:Rotation,protectedCells:readonly Point[]=[]):Building|null {
 if(!id||buildings.some(b=>b.id===id)||!Number.isInteger(center.x)||!Number.isInteger(center.z)||![0,1,2,3].includes(rotation))return null;
 const footprint:Point[]=[];
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)footprint.push({x:center.x+dx,z:center.z+dz});
 const d=[{x:0,z:2},{x:2,z:0},{x:0,z:-2},{x:-2,z:0}][rotation]!;
 const access={x:center.x+d.x,z:center.z+d.z};
 const cells=[...footprint,access];
 const occupied=[...protectedCells,...buildings.flatMap(b=>[...b.footprint,b.access])];
 if(cells.some(p=>p.x<grid.min||p.x>grid.max||p.z<grid.min||p.z>grid.max||!grid.walkable(p)||occupied.some(q=>same(p,q))||Math.abs(terrainHeight(p.x,p.z)-terrainHeight(center.x,center.z))>.5))return null;
 const b:Building={id,kind:'cabaña',center:{...center},rotation,footprint,access,stage:0,work:0,materials:createInventory(18)};
 buildings.push(b);return b;
}
export function missing(b:Building,r:Material):number {return completed(b)?0:Math.max(0,hutStages[b.stage]![r]-quantity(b.materials,r));}
export type BuildAction={kind:'pickup'|'deliver';resource:Material;amount:number;goal:Point}|{kind:'work';goal:Point}|{kind:'wait'};
export function planBuild(b:Building,bag:Inventory,depot:{position:Point;inventory:Inventory}):BuildAction {
 if(completed(b))return {kind:'wait'};
 for(const r of materials){const amount=Math.min(missing(b,r),quantity(bag,r));if(amount>0)return {kind:'deliver',resource:r,amount,goal:b.access};}
 for(const r of materials){const amount=Math.min(missing(b,r),quantity(depot.inventory,r),freeCapacity(bag));if(amount>0)return {kind:'pickup',resource:r,amount,goal:depot.position};}
 if(materials.some(r=>missing(b,r)>0))return {kind:'wait'};
 return {kind:'work',goal:b.access};
}
// Recheck the action against current stock and position: simultaneous builders cannot overdeliver or double-consume.
export function executeBuild(b:Building,bag:Inventory,depot:{position:Point;inventory:Inventory},position:Point,action:BuildAction):boolean {
 if(completed(b)||action.kind==='wait')return false;
 if(action.kind==='pickup'||action.kind==='deliver'){
  const goal=action.kind==='pickup'?depot.position:b.access;
  if(!same(position,goal))return false;
  const amount=Math.min(action.amount,missing(b,action.resource));
  if(amount<=0)return false;
  return action.kind==='pickup'?transfer(depot.inventory,bag,action.resource,amount):transfer(bag,b.materials,action.resource,amount);
 }
 if(!same(position,b.access)||materials.some(r=>missing(b,r)>0))return false;
 b.work++;
 const stage=hutStages[b.stage]!;
 if(b.work>=stage.work){for(const r of materials)if(stage[r]>0)withdraw(b.materials,r,stage[r]);b.stage++;b.work=0;}
 return true;
}
