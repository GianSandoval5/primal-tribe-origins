import {findPath,type Grid,type Point} from '../world/navigation.ts';
import {lifeStage} from './identity.ts';
import type {Villager} from './world.ts';
export interface ArcheryLane {id:string;stand:Point;target:Point;owner:string|null;arrows:number}
export interface ArcheryRange {lanes:ArcheryLane[];experience:Map<string,number>}
export type ArcheryAction='shoot'|'retrieve';
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function createArcheryRange():ArcheryRange {
 return {lanes:[-2,2].map((z,i)=>({id:'lane-'+i,stand:{x:-8,z},target:{x:-11,z},owner:null,arrows:0})),experience:new Map()};
}
export function archeryLevel(range:ArcheryRange,id:string):number {return Math.min(9,1+Math.floor((range.experience.get(id)??0)/10));}
export function releaseLane(range:ArcheryRange,id:string):void {for(const lane of range.lanes)if(lane.owner===id)lane.owner=null;}
export function canTrain(v:Villager):boolean {return v.job==='arquero'&&v.activity==='trabajar'&&['adulto','anciano'].includes(lifeStage(v.ageYears));}
export function trainingGoal(lane:ArcheryLane):Point {return lane.arrows>=3?lane.target:lane.stand;}
export function reserveLane(range:ArcheryRange,grid:Grid,v:Villager,from:Point):ArcheryLane|null {
 if(!canTrain(v)){releaseLane(range,v.id);return null;}
 let best:ArcheryLane|null=null,length=Infinity;
 for(const lane of range.lanes){
  if(lane.owner!==null&&lane.owner!==v.id)continue;
  if(!findPath(grid,lane.stand,lane.target))continue;
  const route=findPath(grid,from,trainingGoal(lane));if(!route)continue;
  if(lane.owner===v.id)return lane;
  // Prefer a round awaiting recovery over starting another round.
  if(!best||(lane.arrows>=3&&best.arrows<3)||((lane.arrows>=3)===(best.arrows>=3)&&route.length<length)){best=lane;length=route.length;}
 }
 releaseLane(range,v.id);if(best)best.owner=v.id;return best;
}
// Three simulated practice arrows are recovered before the next round. No experience for recovery or travel.
export function executeTraining(range:ArcheryRange,lane:ArcheryLane,v:Villager,position:Point):ArcheryAction|null {
 if(!range.lanes.includes(lane)||lane.owner!==v.id||!canTrain(v)||!same(position,trainingGoal(lane)))return null;
 if(lane.arrows>=3){lane.arrows=0;return 'retrieve';}
 lane.arrows++;range.experience.set(v.id,Math.max(range.experience.get(v.id)??0,Math.min(80,(range.experience.get(v.id)??0)+1)));return 'shoot';
}
