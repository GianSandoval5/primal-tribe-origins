import {completed,type Building} from './construction.ts';
import {hasBedReservations} from './bed-slots.ts';
import {familyBedPoints} from './interiors.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import type {World,Villager} from './world.ts';
export interface Home {buildingId:string;members:[string,string]}
export type Homes=Map<string,Home>;
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
const adult=(v:Villager|undefined)=>!!v&&Number.isFinite(v.ageYears)&&v.ageYears>=18;
function mutual(w:World,a:string,b:string){const x=w.villagers.find(v=>v.id===a),y=w.villagers.find(v=>v.id===b);return a!==b&&adult(x)&&adult(y)&&x?.partnerId===b&&y?.partnerId===a;}
export function homeOf(homes:Homes,id:string){return [...homes.values()].find(h=>h.members.includes(id));}
export function reconcileHomes(homes:Homes,w:World,buildings:readonly Building[],grid:Grid,positions:ReadonlyMap<string,Point>,beds:ReadonlyMap<string,string>){
 for(const [id,h] of homes){const b=buildings.find(b=>b.id===id);if(!b||b.kind!=='cabaña'||!completed(b)||b.level<2||!mutual(w,...h.members))homes.delete(id);}
 for(const a of w.villagers){const partner=a.partnerId;if(!partner||!mutual(w,a.id,partner)||homeOf(homes,a.id)||homeOf(homes,partner))continue;
  const p=positions.get(a.id),q=positions.get(partner);if(!p||!q)continue;
  let best:Building|undefined,distance=Infinity;
  for(const b of buildings){if(b.kind!=='cabaña'||!completed(b)||b.level<2||homes.has(b.id)||hasBedReservations(b,beds)||[...positions.values()].some(pos=>b.footprint.some(cell=>same(pos,cell))))continue;
   const [left,right]=familyBedPoints(b);const x=findPath(grid,p,left),y=findPath(grid,q,right);if(!x||!y)continue;
   if(x.length+y.length<distance){distance=x.length+y.length;best=b;}
  }
  if(best)homes.set(best.id,{buildingId:best.id,members:[a.id,partner]});
 }
}
export function familySleep(homes:Homes,buildings:readonly Building[],grid:Grid,id:string,from:Point,occupied:readonly Point[]){
 const home=homeOf(homes,id),building=buildings.find(b=>b.id===home?.buildingId);if(!home||!building||building.kind!=='cabaña'||!completed(building)||building.level<2)return null;
 const index=home.members[0]===id?0:1,point=familyBedPoints(building)[index];
 return occupied.some(p=>same(p,point))||!findPath(grid,from,point)?null:{building,point,index};
}
