import type {Kitchen} from '../simulation/kitchen.ts';
import type {Villager} from '../simulation/world.ts';
import type {AgentTravel} from '../simulation/spatial.ts';
import type {Point} from '../world/navigation.ts';
export type KitchenAction='none'|'dining'|'cooking'|'waiting'|'serving';
const same=(a:Point,b:Point)=>a.x===b.x&&a.z===b.z;
export function kitchenAction(k:Kitchen|null,v:Villager,a:AgentTravel,moving:boolean):KitchenAction {
 if(!k)return 'none';
 if(k.service){if(k.service.carrying.has(v.id)&&a.tableAction==='carrying')return 'serving';if(moving)return 'none';if(a.tableAction==='waiting'&&same(a.position,k.hearth))return 'waiting';if(a.tableAction==='waiting-meal'&&k.seats.some((p,i)=>k.reservations.get(i)===v.id&&same(p,a.position)))return 'waiting';if(a.tableAction==='serving')return 'serving';if(a.tableAction==='eating'&&a.executing)return 'dining';if(a.tableAction==='cooking'&&a.executing)return 'cooking';return 'none';}
 if(moving||!a.executing)return 'none';
 if(v.activity==='comer'&&k.seats.some((p,i)=>k.reservations.get(i)===v.id&&same(p,a.position)))return 'dining';
 if(v.job==='cocinero'&&v.activity==='trabajar'&&same(k.hearth,a.position))return 'cooking';
 return 'none';
}
export function diningPose(time:number){return {leftArm:-.7,rightArm:-1.25+Math.sin(time*4)*.25,hip:-Math.PI/2,knee:Math.PI/2,lift:-.04};}
export function cookingPose(time:number){return {leftArm:-.65,rightArm:-.9+Math.sin(time*5)*.22,tilt:.08};}
export function diningYaw(p:Point):number{return Math.atan2(-p.x,-p.z);}
