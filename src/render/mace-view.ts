import {maceLevel,type MaceField,type MaceStation,type MaceAction} from '../simulation/mace.ts';
import type {AgentTravel} from '../simulation/spatial.ts';
import type {Villager} from '../simulation/world.ts';
export function maceView(field:MaceField|null,v:Villager,a:AgentTravel,moving:boolean):{station:MaceStation;action:MaceAction;yaw:number}|null {
 if(!field||moving||!a.executing||v.job!=='guerrero de mazo'||v.activity!=='trabajar'||!a.maceAction)return null;
 const station=field.stations.find(s=>s.owner===v.id);
 if(!station)return null;
 const p=a.maceAction==='practice'?station.stand:station.dummy;
 if(a.position.x!==p.x||a.position.z!==p.z)return null;
 return {station,action:a.maceAction,yaw:Math.atan2(station.dummy.x-station.stand.x,station.dummy.z-station.stand.z)};
}
export function maceSkill(field:MaceField,id:string){return {xp:field.experience.get(id)??0,level:maceLevel(field,id)};}
export function macePose(action:MaceAction,phase:number){
 const t=Math.max(0,Math.min(1,phase));
 return action==='practice'?{leftArm:-.4,rightArm:-.7-1.1*Math.sin(Math.PI*t),tilt:.12*Math.sin(Math.PI*t)}:{leftArm:-.8,rightArm:-.8,tilt:.25};
}
