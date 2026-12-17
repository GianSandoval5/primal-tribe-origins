import {builtCells,builtHomeLevel,supportsExpansion,builtExpansionLevel} from './footprint.ts';
import {completed,type Building} from './construction.ts';
import {gateCorridor,gateStep} from './fortifications.ts';
import {isPracticeBuilding} from './services.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function doorway(b:Building):Point {
 return {x:(b.center.x+b.access.x)/2,z:(b.center.z+b.access.z)/2};
}
// Two lateral bed cells connected to the central aisle, rotated with the door.
export function familyBedPoints(b:Building):[Point,Point]{
 const dx=(b.access.x-b.center.x)/2,dz=(b.access.z-b.center.z)/2;
 return [{x:b.center.x-dz,z:b.center.z+dx},{x:b.center.x+dz,z:b.center.z-dx}];
}
export function nurseryPoint(b:Building):Point {return {x:b.center.x-(b.access.x-b.center.x)/2,z:b.center.z-(b.access.z-b.center.z)/2};}
export function buildingGrid(base:Grid,buildings:readonly Building[],family:(b:Building)=>boolean=()=>false):Grid {
 return {...base,walkable:p=>base.walkable(p)&&buildings.every(b=>!b.footprint.some(q=>same(p,q))||gateCorridor(b,p)||(completed(b)&&b.kind!=='pozo'&&b.kind!=='torre de vigilancia'&&b.kind!=='muralla'&&b.kind!=='puerta defensiva'&&(b.kind==='corral'||(b.kind==='cocina'||b.kind==='guardería'||b.kind==='discoteca')&&builtCells(b).some(q=>same(p,q))||b.kind==='casa del jefe'&&builtCells(b).some(q=>same(p,q))||isPracticeBuilding(b.kind)&&builtCells(b).some(q=>same(p,q))||(supportsExpansion(b.kind)&&b.kind!=='cabaña'&&builtExpansionLevel(b)>=2&&builtCells(b).some(q=>same(p,q)))||(b.kind==='cabaña'&&builtHomeLevel(b)>=2&&builtCells(b).some(q=>same(p,q)))||same(p,b.center)||same(p,doorway(b))||(family(b)&&(familyBedPoints(b).some(q=>same(p,q))||(b.level>=3&&same(p,nurseryPoint(b)))))))),
 canStep:(from,to)=>base.canStep?.(from,to)!==false&&buildings.every(b=>{
  const inside=(p:Point)=>b.footprint.some(q=>same(p,q));
  if(inside(from)===inside(to)||(b.kind==='corral'||isPracticeBuilding(b.kind))&&completed(b))return true;
  if(b.kind==='puerta defensiva')return completed(b)&&gateStep(b,from,to);
  return completed(b)&&b.kind!=='pozo'&&b.kind!=='torre de vigilancia'&&b.kind!=='muralla'&&((same(from,doorway(b))&&same(to,b.access))||(same(to,doorway(b))&&same(from,b.access)));
 })};
}
export function releaseBed(beds:Map<string,string>,agentId:string):void {
 for(const [id,owner] of beds)if(owner===agentId)beds.delete(id);
}
export function reserveBed(buildings:readonly Building[],beds:Map<string,string>,grid:Grid,agentId:string,from:Point,occupied:readonly Point[]):Building|null {
 let best:Building|null=null,length=Infinity;
 for(const b of buildings){
  const owner=beds.get(b.id);
  if(b.kind!=='cabaña'||!completed(b)||(owner!==undefined&&owner!==agentId)||occupied.some(p=>same(p,b.center)))continue;
  const path=findPath(grid,from,b.center);
  if(!path)continue;
  if(owner===agentId)return b;
  if(path.length<length){best=b;length=path.length;}
 }
 releaseBed(beds,agentId);
 if(best)beds.set(best.id,agentId);
 return best;
}
// The reservation belongs to the office, not to a historical leader.
export function reconcileResidenceBeds(buildings:readonly Building[],beds:Map<string,string>,chiefId:string|null):void {
 for(const b of buildings)if(b.kind==='casa del jefe'&&(!completed(b)||beds.get(b.id)!==chiefId))beds.delete(b.id);
}
export function reserveChiefResidence(buildings:readonly Building[],beds:Map<string,string>,grid:Grid,chiefId:string|null,agentId:string,from:Point,occupied:readonly Point[]):Building|null {
 if(chiefId!==agentId)return null;
 const b=buildings.find(b=>b.kind==='casa del jefe'&&completed(b));
 if(!b||occupied.some(p=>same(p,b.center))||!findPath(grid,from,b.center))return null;
 releaseBed(beds,agentId);beds.set(b.id,agentId);return b;
}
