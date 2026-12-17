import {completed,type Building} from './construction.ts';
import {builtExpansionLevel,localCell} from './footprint.ts';
import {environmentAt} from './environment.ts';
import {findPath,type Grid,type Point} from '../world/navigation.ts';
import type {Villager,World} from './world.ts';
export const MAX_NIGHTCLUBS=3;
export type ClubAction='to-dance'|'dancing'|'to-swim'|'swimming'|'to-dj'|'mixing';
export type ClubSlot={point:Point;kind:'dance'|'pool'};
export interface ClubAgent {position:Point;destination:Point;executing:boolean;clubAction?:ClubAction|null}
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function canPlaceNightclub(buildings:readonly Building[]){return buildings.filter(b=>b.kind==='discoteca').length<MAX_NIGHTCLUBS;}
export function clubOpen(tick:number){const e=environmentAt(tick);return (e.hour>=19||e.hour<1)&&e.rain<.85;}
export function clubLocalSlots(b:Building):ClubSlot[]{
 if(b.kind!=='discoteca')return [];
 const dance=[[-1,0],[1,0],[-1,1],[1,1],[2,0],[2,1],[-2,0],[-2,1]];
 const pool=[[0,-1],[2,-1],[-2,-1],[0,-2],[1,-2],[-1,-2],[0,-3],[1,-3]];
 const level=builtExpansionLevel(b);
 return [...dance.slice(0,[4,6,8,8,8][level-1]!).map(([x,z])=>({point:{x:x!,z:z!},kind:'dance' as const})),...pool.slice(0,[1,2,3,6,8][level-1]!).map(([x,z])=>({point:{x:x!,z:z!},kind:'pool' as const}))];
}
export function clubSlots(b:Building){return clubLocalSlots(b).map(s=>({...s,point:localCell(b.center,b.rotation,s.point.x,s.point.z)}));}
function healthy(v:Villager){return v.ageYears>=18&&v.hunger<50&&v.energy>=40&&(v.thirst??0)<60&&(v.health??100)>=70;}
export function canDJ(v:Villager,w:World){return clubOpen(w.tick)&&healthy(v)&&v.job==='DJ'&&v.activity==='trabajar';}
export function canParty(v:Villager,w:World){return clubOpen(w.tick)&&healthy(v)&&v.job!=='DJ'&&(v.activity==='descansar'||v.activity==='trabajar')&&v.ageYears<60;}
// Stagger recreational breaks so most working adults continue their duties.
export function partyWindow(v:Villager,w:World){let hash=0;for(const ch of v.id)hash=(Math.imul(hash,31)+ch.charCodeAt(0))>>>0;return v.activity==='descansar'||(w.tick+hash%60)%60<24;}
export function selectClub(buildings:readonly Building[],grid:Grid,from:Point,reserved:readonly Point[],dj=false,preferPool=false,staffed:(b:Building)=>boolean=()=>true){
 let best:{building:Building;slot:ClubSlot;score:number}|null=null;
 for(const b of buildings){if(b.kind!=='discoteca'||!completed(b)||(!dj&&!staffed(b)))continue;
  const slots:ClubSlot[]=dj?[{point:b.center,kind:'dance'}]:clubSlots(b);
  for(const slot of slots){if(reserved.some(p=>same(p,slot.point)))continue;const route=findPath(grid,from,slot.point);if(!route)continue;const score=route.length+(!dj&&((slot.kind==='pool')!==preferPool)?8:0);if(!best||score<best.score)best={building:b,slot,score};}
 }return best;
}
export function staffedClub(b:Building,w:World,agents:ReadonlyMap<string,ClubAgent>){
 return completed(b)&&w.villagers.some(v=>{const a=agents.get(v.id);return canDJ(v,w)&&a?.clubAction==='mixing'&&a.executing&&same(a.position,b.center);});
}
export function recordClubRest(w:World,buildings:readonly Building[],agents:ReadonlyMap<string,ClubAgent>){
 for(const b of buildings){if(b.kind!=='discoteca'||!staffedClub(b,w,agents))continue;
  for(const slot of clubSlots(b)){const v=w.villagers.find(v=>{const a=agents.get(v.id);return canParty(v,w)&&a?.executing&&a.clubAction===(slot.kind==='pool'?'swimming':'dancing')&&same(a.position,slot.point);});if(v)v.energy=Math.min(100,v.energy+1);}
 }
}
