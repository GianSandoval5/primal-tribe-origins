import {findPath,type Grid,type Point} from '../world/navigation.ts';
import {terrainHeight} from '../world/terrain.ts';
import {owns,type Territory} from './territory.ts';
export function findAltarSite(t:Territory,grid:Grid,origin:Point,protectedCells:readonly Point[]):Point|null{
 for(let r=2;r<=10;r++)for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){
  if(Math.max(Math.abs(x),Math.abs(z))!==r)continue;
  const p={x,z};
  if(!owns(t,p)||protectedCells.some(q=>q.x===x&&q.z===z)||!grid.walkable(p))continue;
  if(Math.abs(terrainHeight(x,z)-terrainHeight(x+.4,z))>.25||Math.abs(terrainHeight(x,z)-terrainHeight(x,z+.4))>.25)continue;
  if(findPath(grid,origin,p))return p;
 }
 return null;
}
