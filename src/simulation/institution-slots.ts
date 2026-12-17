import type {Building} from './construction.ts';
import {completed} from './construction.ts';
import {builtExpansionLevel,localCell} from './footprint.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
export const sameSlot=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function institutionLocalSlots(b:Building):Point[]{
 if(b.kind!=='escuela'&&b.kind!=='clínica')return [];
 const level=builtExpansionLevel(b);
 const offsets=[{x:0,z:0},{x:2,z:0},{x:-2,z:0},{x:0,z:-2},{x:2,z:-2},{x:-2,z:-2},{x:0,z:-3},{x:2,z:-3}];
 return offsets.slice(0,b.kind==='escuela'?[1,2,3,6,8][level-1]!: [1,2,3,4,5][level-1]!);
}
export function institutionSlots(b:Building){return institutionLocalSlots(b).map(p=>localCell(b.center,b.rotation,p.x,p.z));}
export function selectInstitutionSlot(buildings:readonly Building[],kind:'escuela'|'clínica',grid:Grid,from:Point,reserved:readonly Point[]){
 let best:{building:Building;point:Point;distance:number}|null=null;
 for(const b of buildings){if(b.kind!==kind||!completed(b))continue;
  for(const point of institutionSlots(b)){if(reserved.some(p=>sameSlot(p,point)))continue;const route=findPath(grid,from,point);if(route&&(!best||route.length<best.distance))best={building:b,point,distance:route.length};}
 }
 return best;
}
