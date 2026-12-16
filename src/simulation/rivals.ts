import {validResidents,type RivalResident} from './rival-residents.ts';
import {validDiplomacy,type Diplomacy} from './diplomacy.ts';
import {validMarket,type TradeStock} from './trade.ts';
export const RIVAL_NAMES=['Tribu del Roble','Tribu del Valle'] as const;
export interface RivalPoint {x:number;z:number}
export interface RivalCamp {id:string;sectorId:string;position:RivalPoint;residents?:RivalResident[];diplomacy?:Diplomacy;market?:TradeStock}
export interface RivalSector {id:string;x:number;z:number;minX:number;maxX:number;minZ:number;maxZ:number}
export interface RivalTerritory {sectors:readonly RivalSector[];owned:readonly string[];ritual?:{sectorId:string};rivals?:readonly RivalCamp[]}
export const MAX_RIVAL_CAMPS=RIVAL_NAMES.length;
export const rivalName=(c:RivalCamp)=>RIVAL_NAMES[Number(c.id.slice(-1))]??'Tribu rival';
export function campCells(p:RivalPoint):RivalPoint[]{const cells:RivalPoint[]=[];for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)cells.push({x:p.x+x,z:p.z+z});return cells;}
const inside=(s:RivalSector,p:RivalPoint)=>p.x>=s.minX&&p.x<=s.maxX&&p.z>=s.minZ&&p.z<=s.maxZ;
export function discoverRivals(t:RivalTerritory,available:(p:RivalPoint)=>boolean,reachable:(p:RivalPoint)=>boolean):RivalCamp[]{
 if(t.rivals)return [...t.rivals];
 const sectors=t.sectors.filter(s=>!t.owned.includes(s.id)&&s.id!==t.ritual?.sectorId).sort((a,b)=>Math.abs(a.x)+Math.abs(a.z)-Math.abs(b.x)-Math.abs(b.z)||a.id.localeCompare(b.id));
 const camps:RivalCamp[]=[];
 for(const s of sectors){const x=Math.round((s.minX+s.maxX)/2)+0,z=Math.round((s.minZ+s.maxZ)/2)+0;
  let chosen:RivalPoint|undefined;
  for(const dx of [0,-3,3,-6,6]){for(const dz of [0,-3,3,-6,6]){const p={x:x+dx,z:z+dz};if(campCells(p).every(q=>inside(s,q)&&available(q))&&reachable(p)){chosen=p;break;}}if(chosen)break;}
  if(chosen)camps.push({id:'rival-'+camps.length,sectorId:s.id,position:chosen});
  if(camps.length===MAX_RIVAL_CAMPS)break;
 }
 return camps;
}
export function validRivals(t:RivalTerritory):boolean {
 if(t.rivals===undefined)return true;
 if(!Array.isArray(t.rivals)||t.rivals.length<1||t.rivals.length>MAX_RIVAL_CAMPS)return false;
 const sectors=new Set<string>();
 for(const [i,c] of t.rivals.entries()){if(!c||c.id!=='rival-'+i||!c.position||!Number.isSafeInteger(c.position.x)||!Number.isSafeInteger(c.position.z)||t.owned.includes(c.sectorId)||t.ritual?.sectorId===c.sectorId||sectors.has(c.sectorId))return false;const s=t.sectors.find(s=>s.id===c.sectorId);if(!s||!campCells(c.position).every(p=>inside(s,p))||!validResidents(c,s)||!validDiplomacy(c.diplomacy)||!validMarket(c.market))return false;sectors.add(c.sectorId);}
 return true;
}
// Select a source only when a traversable route exists. Stable order resolves ties.
export function raidSource(camps:readonly RivalCamp[],target:RivalPoint,distance:(a:RivalPoint,b:RivalPoint)=>number|null):RivalCamp|undefined {
 let best:RivalCamp|undefined,length=Infinity;
 for(const c of camps){const d=distance(c.position,target);if(d!==null&&d<length){best=c;length=d;}}
 return best;
}
