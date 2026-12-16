import {createFishery,MAX_FISH_SITES,reserveFishing,catchFish,canFish,type Fishery,type FishingAction} from './fishing.ts';
import {riverCenter,RIVER_HALF_WIDTH} from '../world/terrain.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import {quantity,freeCapacity,deposit,transfer} from './inventory.ts';
import {rawSpace} from './kitchen.ts';
import type {Depot} from './haul.ts';
import type {Villager} from './world.ts';
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function riverFishingCell(p:Point):boolean {const d=riverCenter(p.z)-p.x;return Number.isInteger(p.x)&&Number.isInteger(p.z)&&d>=RIVER_HALF_WIDTH+1.15&&d<=RIVER_HALF_WIDTH+4.5;}
export function locateFishing(grid:Grid,origin:Point,excluded:readonly Point[]):Fishery|null {
 const points:Point[]=[];
 for(const z of [0,8,-8,16,-16,24,-24,32,-32,40,-40]){
  if(z<grid.min||z>grid.max)continue;
  const bank=Math.floor(riverCenter(z)-RIVER_HALF_WIDTH-1.15);
  for(let x=bank;x>=bank-3;x--){const p={x,z};if(x<grid.min||x>grid.max||!riverFishingCell(p)||excluded.some(q=>same(p,q))||!findPath(grid,origin,p))continue;points.push(p);break;}
  if(points.length===MAX_FISH_SITES)break;
 }
 return points.length?createFishery(points):null;
}
export function planFishing(f:Fishery,grid:Grid,v:Villager,from:Point,depot:Depot):FishingAction|null {
 return reserveFishing(f,v,from,(a,b)=>findPath(grid,a,b)?.length??null,quantity(v.inventory,'peces'),freeCapacity(v.inventory),rawSpace(depot.inventory),depot.position);
}
export function executeFishing(f:Fishery,v:Villager,at:Point,depot:Depot,a:FishingAction):boolean {
 if(!canFish(v)||!same(at,a.goal))return false;
 if(a.kind==='store')return same(at,depot.position)&&transfer(v.inventory,depot.inventory,'peces',Math.min(quantity(v.inventory,'peces'),rawSpace(depot.inventory)));
 return catchFish(f,v,at,a,freeCapacity(v.inventory),rawSpace(depot.inventory),n=>deposit(v.inventory,'peces',n));
}
