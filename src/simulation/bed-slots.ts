import type {Building} from './construction.ts';
import {completed} from './construction.ts';
import {builtHomeLevel,localCell,sameCell} from './footprint.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import type {Homes} from './homes.ts';
import type {Villager} from './world.ts';
export type BedIndex=0|1|2|3;
export interface Lodging {building:Building;index:BedIndex;point:Point;key:string}
export function bedCapacity(b:Building):number{
 if(b.kind==='casa del jefe')return 1;
 if(b.kind!=='cabaña')return 0;
 const l=builtHomeLevel(b);return l===5?4:l===4?3:l>=2?2:1;
}
export function bedKey(b:Building,index:BedIndex){return index===0?b.id:b.id+'#bed-'+index;}
export function bedLocal(b:Building,index:BedIndex):Point{
 if(bedCapacity(b)===1)return {x:0,z:0};
 return [{x:-1,z:0},{x:1,z:0},{x:-2,z:0},{x:2,z:0}][index]!;
}
export function bedPoint(b:Building,index:BedIndex):Point{const p=bedLocal(b,index);return localCell(b.center,b.rotation,p.x,p.z);}
export function lodgingSlots(b:Building):Lodging[]{
 return Array.from({length:bedCapacity(b)},(_,i)=>{const index=i as BedIndex;return {building:b,index,key:bedKey(b,index),point:bedPoint(b,index)};});
}
export function hasBedReservations(b:Building,beds:ReadonlyMap<string,string>){return lodgingSlots(b).some(slot=>beds.has(slot.key));}
export function assignedLodging(buildings:readonly Building[],beds:ReadonlyMap<string,string>,id:string){return buildings.flatMap(lodgingSlots).find(slot=>beds.get(slot.key)===id);}
export function reserveLodging(buildings:readonly Building[],beds:Map<string,string>,homes:Homes|null,v:Villager,grid:Grid,from:Point,occupied:readonly Point[],nurseries:ReadonlySet<string>=new Set()):Lodging|null{
 const candidates:{slot:Lodging;distance:number;family:boolean}[]=[];
 for(const b of buildings){
  if(b.kind!=='cabaña'||!completed(b))continue;
  const home=homes?.get(b.id),child=!!home&&v.ageYears>=3&&v.parentIds.some(id=>home.members.includes(id));
  if(home&&!child||!home&&nurseries.has(b.id))continue;
  for(const slot of lodgingSlots(b)){
   if(home&&slot.index<2)continue;
   const owner=beds.get(slot.key);
   if(owner!==undefined&&owner!==v.id||occupied.some(p=>sameCell(p,slot.point)))continue;
   const path=findPath(grid,from,slot.point);if(!path)continue;
   candidates.push({slot,distance:path.length,family:child});
  }
 }
 candidates.sort((a,b)=>Number(b.family)-Number(a.family)||Number(beds.get(b.slot.key)===v.id)-Number(beds.get(a.slot.key)===v.id)||a.distance-b.distance);
 const selected=candidates[0]?.slot??null;
 for(const [key,owner] of beds)if(owner===v.id) beds.delete(key);
 if(selected)beds.set(selected.key,v.id);
 return selected;
}
