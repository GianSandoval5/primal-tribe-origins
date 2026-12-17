import {completed,type Building,type BuildingKind} from './construction.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import type {Villager} from './world.ts';
export const MAX_WALLS=40,MAX_GATES=10,MAX_REFUGES=10;
export function isFortification(kind:BuildingKind):boolean{return kind==='muralla'||kind==='puerta defensiva'||kind==='refugio';}
export function canPlaceFortification(buildings:readonly Building[],kind:BuildingKind):boolean{
 const max=kind==='muralla'?MAX_WALLS:kind==='puerta defensiva'?MAX_GATES:MAX_REFUGES;
 return isFortification(kind)&&buildings.filter(b=>b.kind===kind).length<max;
}
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
// Friendly passage is the axial three-cell corridor through a finished gate.
export function gateCorridor(b:Building,p:Point):boolean{
 return b.kind==='puerta defensiva'&&completed(b)&&(b.rotation%2===0?p.x===b.center.x:p.z===b.center.z)&&Math.abs(p.x-b.center.x)+Math.abs(p.z-b.center.z)<=1;
}
export function gateStep(b:Building,from:Point,to:Point):boolean{
 const dx=(b.access.x-b.center.x)/2,dz=(b.access.z-b.center.z)/2;
 const ends=[{x:b.center.x+dx,z:b.center.z+dz},{x:b.center.x-dx,z:b.center.z-dz}];
 const outside=[b.access,{x:b.center.x-2*dx,z:b.center.z-2*dz}];
 return ends.some((p,i)=>same(from,p)&&same(to,outside[i]!)||same(to,p)&&same(from,outside[i]!));
}
// Hostile travellers cannot use the friendly gate corridor or occupy refuge interiors.
export function hostileGrid(grid:Grid,buildings:readonly Building[]):Grid{
 const blocked=buildings.filter(b=>completed(b)&&(b.kind==='puerta defensiva'||b.kind==='refugio'||b.kind==='casa del jefe'));
 return {...grid,walkable:p=>grid.walkable(p)&&!blocked.some(b=>b.footprint.some(q=>same(p,q)))};
}
export function canShelter(v:Villager):boolean{return v.ageYears>=3&&!['guardia','arquero','guerrero de mazo'].includes(v.job)&&(v.activity==='trabajar'||v.activity==='descansar');}
export function refugeGoal(buildings:readonly Building[],grid:Grid,from:Point,reserved:readonly Point[]):Point|null{
 let best:Point|null=null,length=Infinity;
 for(const b of buildings){if(b.kind!=='refugio'||!completed(b)||reserved.some(p=>same(p,b.center)))continue;const path=findPath(grid,from,b.center);if(path&&path.length<length){best=b.center;length=path.length;}}
 return best?{...best}:null;
}
