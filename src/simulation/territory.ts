import type {Grid,Point} from '../world/navigation.ts';
import {quantity,withdraw,type Inventory} from './inventory.ts';
import {currentChief,type ChiefState} from './chief.ts';
import type {World} from './world.ts';
import type {Ritual} from './ritual.ts';
import type {RivalCamp} from './rivals.ts';
export const SECTOR_SIZE=24;
export type Offering={madera:number;piedra:number;fruta:number};
const materials=['madera','piedra','fruta'] as const;
export const essentialReserve:Readonly<Offering>={madera:12,piedra:6,fruta:8};
export interface Sector {id:string;x:number;z:number;minX:number;maxX:number;minZ:number;maxZ:number}
export interface Expansion {sectorId:string;chiefId:string;tick:number;offering:Offering}
export interface Territory {sectors:Sector[];founderId:string;owned:string[];history:Expansion[];altar?:Point;ritual?:Ritual;rivals?:RivalCamp[]}
const index=(n:number)=>Math.floor((n+SECTOR_SIZE/2)/SECTOR_SIZE);
const idFor=(x:number,z:number)=>`sector:${x},${z}`;
export function sectorAt(t:Territory,p:Point):Sector|undefined{return t.sectors.find(s=>p.x>=s.minX&&p.x<=s.maxX&&p.z>=s.minZ&&p.z<=s.maxZ);}
export function owns(t:Territory,p:Point):boolean {const s=sectorAt(t,p);return !!s&&t.owned.includes(s.id);}
export function createTerritory(grid:Grid,required:readonly Point[]):Territory|null {
 const sectors:Sector[]=[];
 for(let x=index(grid.min);x<=index(grid.max);x++)for(let z=index(grid.min);z<=index(grid.max);z++){
  const minX=x*SECTOR_SIZE-SECTOR_SIZE/2,minZ=z*SECTOR_SIZE-SECTOR_SIZE/2;
  sectors.push({id:idFor(x,z),x,z,minX:Math.max(grid.min,minX),maxX:Math.min(grid.max,minX+SECTOR_SIZE-1),minZ:Math.max(grid.min,minZ),maxZ:Math.min(grid.max,minZ+SECTOR_SIZE-1)});
 }
 const founderId=idFor(0,0),t:Territory={sectors,founderId,owned:[founderId],history:[]};
 if(!sectors.some(s=>s.id===founderId)||required.some(p=>!owns(t,p)))return null;
 return t;
}
export function offeringCost(t:Territory):Offering {const n=t.history.length;return {madera:12+3*n,piedra:8+2*n,fruta:4+Math.floor(n/2)};}
export function adjacentSectors(t:Territory):Sector[]{return t.sectors.filter(s=>!t.owned.includes(s.id)&&t.sectors.some(o=>t.owned.includes(o.id)&&Math.abs(o.x-s.x)+Math.abs(o.z-s.z)===1));}
// Search only owned land and the candidate sector; no crossing unclaimed sectors to unlock it.
function reachable(t:Territory,grid:Grid,origin:Point,s:Sector):boolean {
 if(!owns(t,origin)||!grid.walkable(origin))return false;
 const queue=[origin],seen=new Set([`${origin.x},${origin.z}`]);
 for(let i=0;i<queue.length;i++){
  const p=queue[i]!;if(sectorAt(t,p)?.id===s.id)return true;
  for(const d of [{x:1,z:0},{x:0,z:1},{x:-1,z:0},{x:0,z:-1}]){
   const q={x:p.x+d.x,z:p.z+d.z},key=`${q.x},${q.z}`;
   if(seen.has(key)||q.x<grid.min||q.x>grid.max||q.z<grid.min||q.z>grid.max||!grid.walkable(q)||grid.canStep?.(p,q)===false||(!owns(t,q)&&sectorAt(t,q)?.id!==s.id))continue;
   seen.add(key);queue.push(q);
  }
 }
 return false;
}
export type ExpansionReason='unknown-sector'|'already-owned'|'rival-occupied'|'not-adjacent'|'no-chief'|'unreachable'|'insufficient-resources'|'essential-reserve';
export type ExpansionResult={ok:true;cost:Offering}|{ok:false;reason:ExpansionReason;cost:Offering};
export function expansionShortfall(t:Territory,bag:Readonly<Inventory>):Offering {
 const cost=offeringCost(t);return {madera:Math.max(0,cost.madera+essentialReserve.madera-quantity(bag,'madera')),piedra:Math.max(0,cost.piedra+essentialReserve.piedra-quantity(bag,'piedra')),fruta:Math.max(0,cost.fruta+essentialReserve.fruta-quantity(bag,'fruta'))};
}
export function quoteExpansion(t:Territory,grid:Grid,origin:Point,bag:Inventory,world:World,chief:ChiefState,actorId:string,sectorId:string,alreadyReserved=false):ExpansionResult {
 const cost=offeringCost(t),s=t.sectors.find(s=>s.id===sectorId);
 const fail=(reason:ExpansionReason):ExpansionResult=>({ok:false,reason,cost});
 if(!s)return fail('unknown-sector');
 if(t.owned.includes(s.id))return fail('already-owned');
 if(t.rivals?.some(c=>c.sectorId===s.id))return fail('rival-occupied');
 if(!adjacentSectors(t).some(o=>o.id===s.id))return fail('not-adjacent');
 if(currentChief(world,chief)?.id!==actorId)return fail('no-chief');
 if(!reachable(t,grid,origin,s))return fail('unreachable');
 if(materials.some(r=>quantity(bag,r)<cost[r]))return fail('insufficient-resources');
 if(!alreadyReserved&&materials.some(r=>quantity(bag,r)-cost[r]<essentialReserve[r]))return fail('essential-reserve');
 return {ok:true,cost};
}
export function claimSector(t:Territory,grid:Grid,origin:Point,bag:Inventory,world:World,chief:ChiefState,actorId:string,sectorId:string,alreadyReserved=false):ExpansionResult {
 const result=quoteExpansion(t,grid,origin,bag,world,chief,actorId,sectorId,alreadyReserved);if(!result.ok)return result;
 // All costs validated before any withdrawal; synchronous commit with no intervening tick.
 for(const r of materials)withdraw(bag,r,result.cost[r]);
 t.owned.push(sectorId);t.history.push({sectorId,chiefId:actorId,tick:world.tick,offering:{...result.cost}});return result;
}
