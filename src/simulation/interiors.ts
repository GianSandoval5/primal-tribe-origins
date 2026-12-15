import {completed,type Building} from './construction.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function doorway(b:Building):Point {
 return {x:(b.center.x+b.access.x)/2,z:(b.center.z+b.access.z)/2};
}
// The 3x3 hut has one walkable central bed cell and one entrance cell.
// Unfinished buildings remain entirely blocked; completed walls never become shortcuts.
export function buildingGrid(base:Grid,buildings:readonly Building[]):Grid {
 return {...base,walkable:p=>base.walkable(p)&&buildings.every(b=>!b.footprint.some(q=>same(p,q))||(completed(b)&&(same(p,b.center)||same(p,doorway(b)))))};
}
export function releaseBed(beds:Map<string,string>,agentId:string):void {
 for(const [id,owner] of beds)if(owner===agentId)beds.delete(id);
}
export function reserveBed(buildings:readonly Building[],beds:Map<string,string>,grid:Grid,agentId:string,from:Point,occupied:readonly Point[]):Building|null {
 let best:Building|null=null,length=Infinity;
 for(const b of buildings){
  const owner=beds.get(b.id);
  if(!completed(b)||(owner!==undefined&&owner!==agentId)||occupied.some(p=>same(p,b.center)))continue;
  const path=findPath(grid,from,b.center);
  if(!path)continue;
  if(owner===agentId)return b;
  if(path.length<length){best=b;length=path.length;}
 }
 releaseBed(beds,agentId);
 if(best)beds.set(best.id,agentId);
 return best;
}
