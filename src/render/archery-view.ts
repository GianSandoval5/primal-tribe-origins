import {archeryLevel,type ArcheryRange,type ArcheryLane,type ArcheryAction} from '../simulation/archery.ts';
import type {AgentTravel} from '../simulation/spatial.ts';
import type {Villager} from '../simulation/world.ts';
import type {Point} from '../world/navigation.ts';
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function practiceView(range:ArcheryRange|null,v:Villager,a:AgentTravel,moving:boolean):{lane:ArcheryLane;action:ArcheryAction;yaw:number}|null {
 if(!range||moving||!a.executing||v.job!=='arquero'||v.activity!=='trabajar'||!a.archeryAction)return null;
 const lane=range.lanes.find(l=>l.owner===v.id);
 if(!lane||!same(a.position,a.archeryAction==='shoot'?lane.stand:lane.target))return null;
 return {lane,action:a.archeryAction,yaw:Math.atan2(lane.target.x-lane.stand.x,lane.target.z-lane.stand.z)};
}
export function skillView(range:ArcheryRange,id:string){
 const xp=range.experience.get(id)??0,level=archeryLevel(range,id);
 return {xp,level,percent:level===10?100:(xp%10)*10};
}
export function laneView(lane:ArcheryLane){
 return {occupied:lane.owner!==null,arrows:lane.arrows,label:lane.owner===null?'Libre':lane.arrows===3?'Recuperando ronda':'En práctica'};
}
export function practicePose(action:ArcheryAction,phase:number){
 const t=Math.max(0,Math.min(1,phase));
 return action==='shoot'?{leftArm:-1.25,rightArm:-.85-.35*Math.sin(t*Math.PI),tilt:0}:{leftArm:-.7,rightArm:-.8,tilt:.32};
}
