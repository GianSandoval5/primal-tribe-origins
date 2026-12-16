import {completed,type Building} from './construction.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import type {Inventory} from './inventory.ts';
export const STORAGE_BASE=120,STORAGE_LEVEL_BONUS=60,MAX_STORAGE_BUILDINGS=10;
export function storageCapacity(b:Building):number {return b.kind==='almacén'&&completed(b)?STORAGE_BASE+(b.level-1)*STORAGE_LEVEL_BONUS:0;}
export function storageBonus(buildings:readonly Building[]):number {return buildings.reduce((n,b)=>n+storageCapacity(b),0);}
export function canPlaceStorage(buildings:readonly Building[]):boolean{return buildings.filter(b=>b.kind==='almacén').length<MAX_STORAGE_BUILDINGS;}
// Apply only the change during this tick. Restoring an existing inventory never adds the bonus again.
export function applyStorageGrowth(bag:Inventory,previous:number,buildings:readonly Building[]):void {
 const delta=storageBonus(buildings)-previous;
 if(delta>0)bag.capacity+=delta;
}
export function deliveryPoints(buildings:readonly Building[]):Point[]{return buildings.filter(b=>storageCapacity(b)>0).map(b=>b.center);}
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
// Keep an in-progress reachable route stable; otherwise choose the shortest accessible drop-off.
export function chooseDeliveryPoint(grid:Grid,from:Point,primary:Point,additional:readonly Point[],previous:Point|null=null):Point {
 if(!additional.length)return primary;
 const points=[primary,...additional];
 if(previous&&points.some(p=>same(p,previous))&&findPath(grid,from,previous))return previous;
 let best=primary,length=Infinity;
 for(const p of points){const path=findPath(grid,from,p);if(path&&path.length<length){best=p;length=path.length;}}
 return best;
}
