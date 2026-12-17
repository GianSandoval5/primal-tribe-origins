import {findPath,type Grid,type Point} from '../world/navigation.ts';
import {lifeStage} from './identity.ts';
import type {Villager} from './world.ts';
export interface MaceStation {id:string;stand:Point;dummy:Point;owner:string|null;strikes:number}
export interface MaceField {stations:MaceStation[];experience:Map<string,number>}
export type MaceAction='practice'|'reset';
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function createMaceField():MaceField {
 return {stations:[-4,4].map((z,i)=>({id:'dummy-'+i,stand:{x:7,z},dummy:{x:8,z},owner:null,strikes:0})),experience:new Map()};
}
export function maceLevel(field:MaceField,id:string):number {return Math.min(9,1+Math.floor((field.experience.get(id)??0)/10));}
export function canPracticeMace(v:Villager):boolean {return v.job==='guerrero de mazo'&&v.activity==='trabajar'&&['adulto','anciano'].includes(lifeStage(v.ageYears));}
export function releaseStation(field:MaceField,id:string):void {for(const s of field.stations)if(s.owner===id)s.owner=null;}
export function maceGoal(s:MaceStation):Point {return s.strikes>=4?s.dummy:s.stand;}
export function reserveStation(field:MaceField,grid:Grid,v:Villager,from:Point):MaceStation|null {
 if(!canPracticeMace(v)){releaseStation(field,v.id);return null;}
 let best:MaceStation|null=null,length=Infinity;
 for(const s of field.stations){
  if(s.owner!==null&&s.owner!==v.id)continue;
  if(!findPath(grid,s.stand,s.dummy))continue;
  const path=findPath(grid,from,maceGoal(s));if(!path)continue;
  if(s.owner===v.id)return s;
  if(!best||(s.strikes>=4&&best.strikes<4)||((s.strikes>=4)===(best.strikes>=4)&&path.length<length)){best=s;length=path.length;}
 }
 releaseStation(field,v.id);if(best)best.owner=v.id;return best;
}
// Abstract practice only: four actions, then reset the dummy. No combat or XP for resetting.
export function executeMace(field:MaceField,s:MaceStation,v:Villager,position:Point):MaceAction|null {
 if(!field.stations.includes(s)||s.owner!==v.id||!canPracticeMace(v)||!same(position,maceGoal(s)))return null;
 if(s.strikes>=4){s.strikes=0;return 'reset';}
 s.strikes++;field.experience.set(v.id,Math.max(field.experience.get(v.id)??0,Math.min(80,(field.experience.get(v.id)??0)+1)));return 'practice';
}
